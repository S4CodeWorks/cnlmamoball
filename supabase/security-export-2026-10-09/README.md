# CPM MamoBall — RLS revisada

Migração aplicada no Supabase em 2026-10-09. Estado atual: 37 policies e 9 funções públicas.

Leia **rls-review.md** para correções, testes e limitações. Veja **test-results.json** para os 52 testes SQL após as correções. O estado anterior está em **before/**.

**O banco já foi atualizado. O aplicativo ainda precisa ser publicado com os arquivos alterados no workspace para usar as novas RPCs de push.** A versão antiga escreve diretamente na tabela e agora é bloqueada. O filtro do servidor de broadcast também depende dessa publicação.

Nenhum token, credencial ou registro de usuário foi incluído. Os ataques simulados usaram fixtures sintéticas e ROLLBACK; a limpeza foi conferida.

Os SQLs exportados documentam o estado atual. Não execute policies.sql sobre o banco existente; ele já contém as policies. applied-migration.sql registra o que foi aplicado e não deve ser reaplicado manualmente.
