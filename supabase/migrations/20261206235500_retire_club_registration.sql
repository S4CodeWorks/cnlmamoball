BEGIN;

-- Keep archived registrations in the database while closing application access.
REVOKE ALL PRIVILEGES ON TABLE public.inscricoes FROM PUBLIC, anon, authenticated;
REVOKE INSERT (competition_id, nome, tag, capitao, capitao_game_id, capitao_discord,
  roster, jogadores, status) ON TABLE public.inscricoes FROM authenticated;

DROP POLICY IF EXISTS "authenticated submit inscricao" ON public.inscricoes;
DROP POLICY IF EXISTS "staff manage inscricoes" ON public.inscricoes;

COMMIT;
