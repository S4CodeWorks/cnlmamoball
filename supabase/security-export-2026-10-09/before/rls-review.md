# Revisão de RLS — CPM MamoBall

Data: 2026-10-09. Projeto: edqstqzsauqxvlolarzp.

## Escopo e método

Revisão das 40 policies, 16 tabelas públicas, grants efetivos de tabelas e colunas, default privileges, seis funções públicas, triggers, índices, constraints e policies de Storage. Evidências: metadata.json, policies.sql, functions.sql e structure.md nesta pasta. Policies de profiles/news/push/inscricoes, grants de coluna de profiles, roles e event triggers foram conferidos novamente pelo MCP durante a revisão. Código relacionado: lib/push.ts, lib/db.ts e app/api/notify/route.ts.

Somente leitura de metadados. Nenhum registro pessoal consultado, nenhuma escrita ou tentativa de exploração executada. Não houve teste com tokens de usuários A/B nem simulação de requests REST. “Confirmado” abaixo significa configuração e comportamento autorizado identificados pelo catálogo e regras documentadas; alcance real de cada endpoint requer validação em ambiente de teste. Sem garantia de ausência de outras vulnerabilidades. Configuração de schemas expostos, buckets e políticas de rede não foi auditada integralmente.

## Resultado

Há exposição de rascunhos de notícias, ausência de validação de ownership na criação de assinaturas push e permissões excessivas fora da proteção da RLS. Não foi identificada uma rota direta para um usuário comum se promover a staff na configuração revisada. Os dados esportivos são públicos e staff tem poderes globais: não há isolamento por organização.

| ID | Gravidade | Achado | Evidência / alcance |
| --- | --- | --- | --- |
| RLS-01 | Alta se rascunhos forem confidenciais | news libera conteúdo não publicado | SELECT público true e grants de leitura |
| RLS-02 | Média | Push aceita ownership fornecido pelo cliente | INSERT WITH CHECK true, user_id nullable |
| RLS-03 | Média; impacto potencial alto com execução SQL | TRUNCATE excessivo | 13 tabelas com grant para authenticated; cinco para anon |
| RLS-04 | Média se perfis forem privados | Todos os autenticados leem todos os perfis | SELECT true |
| RLS-05 | Média | Inscrições sem autoria e validação de elegibilidade | INSERT só verifica status |
| RLS-06 | Baixa atualmente; fragilidade de autorização | Ausência de JWT tratada como superadmin | profiles ALL TO PUBLIC |
| RLS-07 | Baixa / endurecimento | SECURITY DEFINER com permissões amplas e search_path mutável | funções e advisors |
| RLS-08 | Média para futuras migrações | Default privileges excessivos | grants automáticos de tabelas/funções/sequences |

## RLS-01 — Rascunhos acessíveis diretamente

Policy public read news: FOR SELECT TO PUBLIC USING (true). anon e authenticated têm SELECT. A coluna published existe, mas a policy não a usa.

Consequência: uma chamada direta de leitura pode solicitar notícias com published=false, incluindo body, title e outros campos. Não se verificou a existência de rascunhos reais. Os filtros published=true em lib/db.ts e cpm_search só protegem esses caminhos; não limitam o acesso direto à tabela.

Correção: substituir a expressão da policy pública por published = true. Manter a policy de staff para leitura e gestão editorial. Editar/substituir a policy existente: acrescentar outra policy permissiva restrita não fecha a abertura, porque a policy true continua autorizando por OR.

Prioridade alta se a equipe usa rascunhos para conteúdo confidencial; média se são apenas itens ocultos sem confidencialidade.

## RLS-02 — Assinaturas push sem comprovação de ownership

INSERT para anon e authenticated tem WITH CHECK (true). user_id é opcional e referencia auth.users. Um cliente pode inserir uma nova assinatura com UUID de outra conta, respeitando a FK. Isso cria uma associação falsa; não demonstra acesso à assinatura existente nem promoção de privilégios.

O frontend recebe userId e envia esse valor, mas código no navegador não constitui autorização. Um usuário autenticado consegue obter UUIDs de outros usuários pela leitura ampla de profiles. Não há validação de formato/tamanho no catálogo revisado além de tipos, NOT NULL e unicidade do endpoint.

UPDATE e DELETE também usam true. O nome “own subscription by endpoint” não implementa ownership: o filtro .eq(endpoint, ...) fica no cliente e não é requisito da policy. Porém, SELECT só permite staff; queries que precisam ler colunas para filtrar/retornar também passam pela policy SELECT. Portanto não é correto afirmar, sem teste, que qualquer usuário consegue atualizar ou apagar qualquer assinatura pela REST. DELETE sem filtro/RETURNING em um canal SQL pode não exigir SELECT; o privilégio não tem limite de ownership. O alcance REST deve ser validado.

Há ainda incompatibilidade funcional: o upsert ON CONFLICT(endpoint) de lib/push.ts exige SELECT e policies aplicáveis; anon não tem SELECT e um autenticado comum não passa na policy SELECT. O cadastro/upsert pode falhar mesmo tendo INSERT=true.

Correção para login obrigatório: ownership derivado de auth.uid(), INSERT WITH CHECK user_id=(SELECT auth.uid()), SELECT/UPDATE/DELETE de linhas próprias e WITH CHECK no UPDATE para impedir reatribuição. Reservar leitura global de endpoints/chaves ao serviço de broadcast ou staff autorizado.

Se push sem login é necessário, implementar fluxo de servidor com prova de posse/capacidade por assinatura e validação de endpoint; user_id IS NULL sozinho não isola visitantes. Não aplicar login obrigatório sem adaptar a funcionalidade anônima existente. Aplicar limites de volume e tamanho fora e dentro do banco conforme apropriado.

## RLS-03 — Grants que não são cobertos por RLS

authenticated tem TRUNCATE em 13 tabelas públicas: bookmarks, club_competitions, clubs, competitions, inscricoes, matches, news, player_competitions, players, profiles, push_subscriptions, scorers e standings.

anon tem TRUNCATE em bookmarks, inscricoes, news, player_competitions e push_subscriptions.

TRUNCATE não está sujeito à RLS. As roles anon/authenticated não têm LOGIN e não são superusers nem BYPASSRLS. Não foi encontrada RPC pública que exponha TRUNCATE, e uma requisição REST comum não oferece SQL arbitrário. Assim, não há comprovação de apagamento remoto anônimo pela REST; o risco cresce se uma RPC, integração ou caminho SQL permitir execução nessa role. FKs também podem impedir alguns truncates.

Correção: revogar TRUNCATE, REFERENCES e TRIGGER de roles de aplicação nas tabelas públicas; avaliar também MAINTAIN quando a versão suportar. Manter apenas operações necessárias. Corrigir default privileges para impedir recorrência.

## RLS-04 — Leitura global de perfis autenticados

SELECT TO authenticated USING (true) permite enumerar id, nick, role e created_at de todos os perfis. Não existe email nessa tabela; não se identificou vazamento de senha/token por essa policy.

Se o produto não oferece diretório público de membros, restringir leitura à própria conta. As policies staff consultam apenas a linha profiles.id=auth.uid(), então essa consulta de autorização pode continuar funcionando com leitura da própria linha. Caso haja diretório, expor somente campos e registros públicos necessários, mantendo roles/dados administrativos privados.

Confirmação de defesa importante: authenticated NÃO tem UPDATE(role), INSERT ou DELETE de profiles. Tem UPDATE(nick) por grant de coluna. O catálogo confirma authenticated_update_role=false e authenticated_update_nick=true. A policy de UPDATE exige id=auth.uid() tanto na linha antiga quanto na nova. Não foi encontrada promoção direta para staff.

## RLS-05 — Inscrições sem autoria verificável

A policy INSERT aceita qualquer autenticado quando status='pendente'. Não há coluna submitter/user_id na tabela. competition_id referencia uma competição existente, mas não há requisito na policy de inscrições abertas, prazo ou representação do time/capitão.

Consequências: autoria não auditável; submissões em nome de terceiros e para competições não elegíveis se o frontend for contornado. reviewed_at, created_at e o id baseado em sequence também podem ser fornecidos quando o grant INSERT cobre a tabela; default não impede valor explícito. CHECKs de nome/tag/capitão e status ajudam, mas não validam identidade, roster ou regra de negócio.

Não há policy SELECT de inscrições para usuário comum: a revisão não identificou leitura das inscrições de outros nem alteração/aprovação por não staff. Staff pode gerenciar globalmente.

Correção: armazenar submitted_by imutável e verificar auth.uid(); validar condição de inscrição da competição no banco/serviço; restringir colunas de INSERT para excluir campos de revisão e identificadores internos; validar JSON e limites; controlar spam no endpoint. Regras de representação de clubes dependem de um modelo de vínculo que hoje não existe.

## RLS-06 — auth.jwt() IS NULL não significa superadmin

superadmin manage profiles é FOR ALL TO PUBLIC com USING/WITH CHECK auth.jwt() IS NULL. A função auth.jwt() lê configurações de sessão de claims; falta de claims é condição de contexto, não comprovação de cargo administrativo.

No fluxo HTTP com claims normais, a condição não autoriza. anon não tem grants de acesso a profiles. authenticated tem apenas SELECT e UPDATE(nick), além dos grants excessivos já descritos. Assim, não se comprovou escalada pela API. Porém uma sessão assumindo authenticated sem claims pode ganhar leitura/alteração de nick em linhas de outras contas. A role postgres já tem BYPASSRLS e não precisa dessa policy para SQL Editor.

Correção: remover a policy ou limitar administração a uma role explícita de banco com os privilégios necessários. Não usar ausência de JWT como prova de autoridade. O trigger lock_role_changes usa o mesmo sinal para permitir mudança de role sem JWT; os grants de coluna atuais bloqueiam mudança de cargo pelo authenticated, mas a proteção é frágil caso um futuro grant seja ampliado.

## RLS-07 — Funções privilegiadas

lock_role_changes é SECURITY DEFINER e não fixa search_path. Advisor do Supabase confirma esse alerta. O corpo usa auth.jwt() qualificado e não contém SQL dinâmico nem referência de tabela não qualificada: o problema atual é de endurecimento, sem vetor demonstrado de execução de código arbitrário. Fixar search_path e qualificar referências.

delete_my_account recebe EXECUTE de PUBLIC. Revogar apenas de anon não resolve a herança de PUBLIC: anon ainda tem execução efetiva. O corpo verifica auth.uid() e apaga apenas esse id em auth.users. Não foi identificada exclusão de outra conta ou execução anônima bem-sucedida. Revogar de PUBLIC e anon; manter authenticated se essa funcionalidade for desejada.

handle_new_user, lock_role_changes e rls_auto_enable também têm EXECUTE amplo. As duas primeiras retornam trigger; a última event_trigger. Não tratar o grant/alerta do advisor como prova de que funcionam como RPC convencional: funções de trigger têm contexto de execução especial. Restringir execução e manter suas dependências.

ensure_rls está ativo e chama rls_auto_enable. Todas as 16 tabelas públicas estão com RLS habilitado. A função captura falhas de ativação e apenas grava log: uma falha futura não aborta a criação da tabela. Usar migrações explícitas com RLS, grants e revisão; não depender apenas do event trigger.

## RLS-08 — Permissões padrão excessivas

Default privileges de postgres/supabase_admin em public concedem permissões amplas a anon/authenticated em tabelas, EXECUTE em funções e privilégios amplos em sequences. Isso facilita exposição de novos objetos, sobretudo RPCs SECURITY DEFINER.

Correção: revisar default privileges por role criadora e schema; estabelecer grants explícitos nas migrações. Atenção: a revogação de EXECUTE em PUBLIC deve considerar o default global de funções; uma revogação apenas no schema não anula permissões globais. Alterar defaults não corrige objetos existentes. Sequences usadas em inserts devem receber apenas privilégios necessários, normalmente USAGE, sem conceder UPDATE/setval a clientes.

## Avaliação das partes bem protegidas

- bookmarks: USING e WITH CHECK exigem user_id=auth.uid(). Ownership não pode ser transferido por UPDATE normal. Grants TRUNCATE continuam sendo risco separado.
- announcement_reads: leitura/deleção próprias e checks de ownership/publicação para INSERT e UPDATE.
- announcements: leitores comuns só acessam published_at não nulo e passado; staff controla escrita.
- Gestão esportiva: escrita baseada em role staff consultada no banco; criação de perfil fixa role='torcedor', ignorando role no metadata do cadastro.
- Storage/logos: leitura pública de logos; upload/update/delete exigem staff e bucket correto. UPDATE sem WITH CHECK explícito herda USING, portanto a ausência não é, sozinha, uma brecha. Não foram auditadas configurações reais dos buckets.
- cpm_search e normalize são SECURITY INVOKER com search_path fixo; não concedem bypass de RLS.
- Nenhuma view em public/storage foi encontrada.
- postgres e service_role têm BYPASSRLS; FORCE RLS não limita essas roles. As chaves de serviço precisam permanecer restritas aos serviços autorizados.

## Organizações e poderes administrativos

O modelo revisado possui clubes e competições, mas não uma relação de membership/organization_id que limite staff. Um staff pode gerenciar dados de todos os clubes/competições e ler todas as inscrições e assinaturas push.

Isso pode ser correto para uma administração central. Se clubes ou organizações devem administrar apenas seus próprios dados, falta uma fronteira de autorização: modelar memberships e conferir escopo em SELECT/INSERT/UPDATE/DELETE. Não presumir que club_id por si só fornece isolamento.

## Ordem de correção

1. Fechar leitura pública de news não publicada.
2. Definir modelo de ownership de push compatível com visitantes e reparar o upsert.
3. Revogar grants excedentes e ajustar defaults.
4. Reduzir exposição de profiles se não for intencional.
5. Associar inscrições a um autor e validar elegibilidade.
6. Remover autorização por JWT ausente e endurecer funções.
7. Antes de publicar mudanças, validar em ambiente de teste com visitante, usuários A/B e staff: leitura/escrita cruzada, transferência de user_id, mudança de role, drafts, upsert push, inscrição fora de prazo e exclusão da própria conta. Isso é plano de validação, não testes já executados.

Proteção contra senhas vazadas está desabilitada segundo o advisor: recomendação adicional de Auth, fora do escopo de RLS.

## Fontes técnicas

- [PostgreSQL — Row Security](https://www.postgresql.org/docs/17/ddl-rowsecurity.html): grants, OR entre policies permissivas, bypass e operações fora da RLS.
- [PostgreSQL — CREATE POLICY](https://www.postgresql.org/docs/17/sql-createpolicy.html): WITH CHECK implícito, SELECT exigido por filtros/RETURNING e ON CONFLICT.
- [Supabase — RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): ownership e policies por operação.
- [Supabase — Column Level Security](https://supabase.com/docs/guides/database/postgres/column-level-security): grants de colunas.
- [PostgreSQL — CREATE FUNCTION](https://www.postgresql.org/docs/17/sql-createfunction.html): SECURITY DEFINER, search_path e EXECUTE/PUBLIC.
- [Supabase — search_path mutável](https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable).

