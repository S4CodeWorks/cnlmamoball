# Revisão final e correções de RLS — CPM MamoBall

Data: 2026-10-09. Projeto: edqstqzsauqxvlolarzp.

## Estado aplicado

A migração **20261009180929_harden_cpm_rls_and_push_capabilities** está aplicada e registrada no Supabase. A exportação atual contém **37 policies e 9 funções públicas**. O estado anterior, incluindo o relatório original, está em before/.

O banco foi alterado. As adaptações de lib/push.ts, lib/push-endpoint.ts, app/api/notify/route.ts e SettingsScreen estão no workspace; **o aplicativo não foi publicado nesta tarefa**. Publique esses arquivos antes de considerar concluída a compatibilidade do push: a versão antiga fazia upsert/delete direto na tabela, agora bloqueados. A interface usa as novas RPCs, com credencial por navegador, mantendo suporte a visitantes.

Não houve ataque contra contas reais, envio de notificações, criação de assinaturas reais, emails de teste ou exclusão de dados de usuários. Os cenários adversariais usaram somente fixtures sintéticas em transações terminadas com ROLLBACK. Um DELETE de conta foi exercitado apenas na fixture A. As consultas de limpeza confirmaram zero fixtures remanescentes nas seis categorias verificadas. Sequences podem ter lacunas normais decorrentes de inserts abortados; elas não foram reiniciadas.

## Mudanças e resultado

| Achado anterior | Correção aplicada | Validação |
| --- | --- | --- |
| Rascunhos públicos | SELECT público de news exige published=true | Visitante e A não leem draft; staff lê e edita |
| Perfis enumeráveis | SELECT apenas id=auth.uid() | A lê próprio perfil; perfil B invisível |
| Escrita push sem ownership | Escrita direta revogada; RPC exige capability de 256 bits | Capability errada não sobrescreve/apaga; hash não legível |
| user_id confiado ao cliente | RPC deriva identidade de auth.uid() | Visitante recebe NULL; autenticado recebe próprio UUID |
| TRUNCATE fora da RLS | Grants públicos reduzidos aos necessários | Nenhuma tabela pública concede TRUNCATE a anon/authenticated |
| Inscrição sem autor | submitted_by derivado do JWT e protegido contra reatribuição por clientes | Spoofing bloqueado; autoria conservada |
| Inscrição em competição fechada | INSERT exige status de competição inscricoes | Aberta aceita; encerrada rejeita |
| Campos de revisão fornecidos pelo candidato | Grant de INSERT limitado a campos de submissão | reviewed_at e submitted_by explícitos rejeitados |
| Cargo protegido por ausência de JWT | Policy superadmin por JWT nulo removida; trigger usa roles autorizadas | Sem JWT não lê/altera B; promoção para staff rejeitada |
| Funções com search_path indefinido | search_path fixo e referências qualificadas | Advisor de search_path desapareceu |
| RPC delete_my_account pública | EXECUTE de PUBLIC/anon revogado | anon rejeitado; A só apaga própria fixture |
| Grants default de postgres amplos | Defaults de tabelas, sequences e funções restritos | Catálogo atual incluído em metadata.json |

### Notícias e perfis

A policy de notícias foi alterada, substituindo USING(true), para evitar que outra policy permissiva continue autorizando rascunhos por OR. Staff mantém suas operações editoriais.

authenticated continua podendo editar apenas nick no próprio perfil. Nenhuma permissão foi adicionada para alterar role ou criar um perfil arbitrário. O trigger de cadastro continua definindo role='torcedor'. As regras de staff consultam apenas o perfil da própria sessão e continuam funcionais com a leitura restrita.

### Push, visitantes e legado

register_push_subscription valida endpoint HTTPS de um serviço conhecido, formato e tamanho das chaves e capability aleatória de 32 bytes, enviada como 64 caracteres hexadecimais. Somente seu hash é armazenado. A mesma capability é exigida para atualizar o mesmo endpoint. Não há parâmetro user_id na RPC; ownership vem do contexto autenticado.

unregister_push_subscription só apaga quando endpoint e hash conferem. authenticated não tem INSERT/UPDATE direto; staff pode ler os campos necessários ao broadcast e remover assinaturas expiradas. O hash não tem grant de SELECT, nem para staff. As funções têm search_path vazio, SQL estático, entradas limitadas e EXECUTE explicitamente para anon/authenticated.

O código do navegador guarda a capability localmente. Assinaturas antigas não receberam uma capability fictícia: quando o cadastro antigo conflita, o navegador invalida sua própria assinatura e tenta registrar uma nova. Um visitante que só conhece um endpoint antigo não pode assumir seu controle. Se o navegador devolver o mesmo endpoint após rotação ou perder o armazenamento local, pode ser necessário renovar a permissão/assinatura. Linhas antigas sem capability permanecem para broadcast e limpeza de expirados.

Os endpoints admitidos são fcm.googleapis.com, updates.push.services.mozilla.com, web.push.apple.com e um subdomínio de notify.windows.com. Provedores adicionais exigem revisão explícita. O servidor de broadcast também valida endpoints, incluindo linhas legadas, antes de realizar uma requisição. Esse filtro do servidor só entra em produção quando o app atualizado for publicado.

### Inscrições

Linhas novas armazenam submitted_by=auth.uid(). Linhas antigas ficam sem autor, porque o histórico não oferece prova de identidade. Após exclusão de conta, a FK permite manter a inscrição com submitted_by=NULL.

Candidatos só podem enviar os campos da inscrição; status precisa ser pendente, reviewed_at precisa ser nulo e a competição deve estar em inscricoes. jogadores deve ser array não vazio de até 100 itens e até 64 KiB; roster até 16 KiB. Essa é uma proteção estrutural, não a validação esportiva completa do roster. Staff mantém revisão e alteração de status, sem reatribuir o autor via API.

## Testes executados

### Antes das correções

Os sete controles registrados em test-results.json confirmaram o estado anterior: visitante conseguia ler o rascunho sintético e cadastrar push atribuído a B; A lia perfil B e submetia inscrição à competição fechada. Também se confirmou o grant de TRUNCATE, sem executar TRUNCATE. A alteração de role e leitura de bookmarks de B já eram bloqueadas.

### Depois das correções

**52 de 52 verificações SQL passaram**, usando SET LOCAL ROLE anon/authenticated e claims sintéticos para usuário A, usuário B e staff.

Cobertura: rascunhos/publicações; leitura e edição cruzada de perfis; promoção/criação de perfil staff; ownership de bookmarks; grants de TRUNCATE; registro, atualização e exclusão de push; capability incorreta; endpoints internos; hashes privados; autoria de inscrições; competição fechada; campo reviewed_at; autoaprovação; roster vazio; revisão por staff; ausência de JWT; exclusão da própria conta e preservação de B.

Também passaram:
- **12 casos de validação de endpoint**: provedores admitidos, localhost, HTTP, domínio semelhante, credenciais na URL, porta não padrão, raiz, domínio arbitrário e URL inválida.
- Cenários do cliente push com mocks de navegador/Supabase: RPC sem user_id, persistência da capability, rotação de assinatura legada, erro na desinscrição e desinscrição legada.
- TypeScript sem emissão e ESLint dos módulos/scripts de segurança alterados.

**Limite da evidência:** os testes SQL simularam as roles e claims no PostgreSQL. Não foram testes HTTP completos com tokens emitidos pelo Auth nem testes em navegadores reais com push services. Não foi realizado scan de rede, teste de carga ou ataque de volume. Os arquivos em tests/ e os scripts no workspace permitem reproduzir as verificações. security-before.sql é um registro do teste anterior, não deve ser usado como expectativa de sucesso após a migração.

## Pontos que continuam exigindo atenção

1. **Publicação do app:** necessária para compatibilidade do push e filtro de endpoints do broadcast. O RLS remoto já está aplicado.
2. **Abuso de volume:** visitantes ainda podem cadastrar assinaturas válidas via RPC, como requisito do produto. Capability prova controle de um registro, não impede criação massiva de registros. CAPTCHA/quota/rate limit em um gateway é trabalho adicional; não foi implantado.
3. **Defaults de supabase_admin:** essa role é gerenciada pela plataforma e postgres não é membro. Seus defaults não foram alterados. Objetos criados sob esse owner precisam continuar recebendo grants e RLS explícitos. Defaults de postgres foram corrigidos.
4. **Administração central:** staff continua com escopo global de clubes/competições e acesso a inscrições e endpoints de broadcast. Não foi inventado um modelo de organizações ou membership sem requisitos de produto.
5. **Senha vazada:** proteção HaveIBeenPwned está desabilitada conforme advisor. Não é RLS e não foi alterada.
6. **Regras esportivas:** comprovação de representação de clubes/capitão, unicidade entre inscrições e validação detalhada de jogadores exigem regras e modelo adicionais.

Não se afirma que “não há mais vulnerabilidades”. A evidência demonstra os controles corrigidos e testados dentro do escopo acima.

## Advisors após a migração

O alerta de search_path mutável foi removido. Os avisos restantes de SECURITY DEFINER correspondem às duas RPCs de push para visitante/autenticado e delete_my_account para autenticado. São acessos intencionais e foram revisados/testados, não alertas ignorados de funções internas expostas. Auth ainda informa proteção de senhas vazadas desabilitada.

## Arquivos desta entrega

- policies.sql: RLS atual, incluindo ENABLE/FORCE.
- functions.sql: funções públicas atuais e ACLs.
- metadata.json: catálogo completo, constraints, índices, triggers, permissões de tabela/coluna, defaults, sequences e advisors.
- grants.sql: grants de tabelas extraídos diretamente das ACLs; grants de coluna estão em metadata.json.
- structure.md: estrutura atual das tabelas públicas.
- applied-migration.sql: SQL aplicado, para rastreabilidade.
- test-results.json: controles anteriores, 52 resultados posteriores e limpeza.
- tests/: fixtures e cenários SQL.
- before/: exportação e revisão anteriores.
- README.md: estado de implantação e leitura rápida.

O bootstrap legado supabase/schema.sql recebeu um bloqueio para impedir reaplicação sobre o projeto endurecido. Ele não deve ser usado para restaurar a RLS atual. Use as migrações; os arquivos de exportação são referência, não dump restaurável nem backup dos registros.

## Referências

- [PostgreSQL — Row Security](https://www.postgresql.org/docs/17/ddl-rowsecurity.html).
- [PostgreSQL — CREATE POLICY](https://www.postgresql.org/docs/17/sql-createpolicy.html).
- [PostgreSQL — CREATE FUNCTION](https://www.postgresql.org/docs/17/sql-createfunction.html).
- [Supabase — Column Level Security](https://supabase.com/docs/guides/database/postgres/column-level-security).
- [Supabase — Advisors](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable).

