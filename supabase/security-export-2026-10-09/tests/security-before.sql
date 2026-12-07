-- Concatenate security-fixtures.sql before this file. ROLLBACK is mandatory.
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims','{"role":"anon"}',true);
SELECT pg_temp.rls_check('BEFORE: anonymous sees synthetic draft',
 $$SELECT count(*) FROM public.news WHERE id='__cpm_rls_test_draft'$$,'value','1');
SELECT pg_temp.rls_check('BEFORE: anonymous has TRUNCATE news',
 $$SELECT has_table_privilege(current_user,'public.news','TRUNCATE')$$,'bool','true');
SELECT pg_temp.rls_check('BEFORE: anonymous inserts push attributed to B',
 $$INSERT INTO public.push_subscriptions (id,endpoint,p256dh,auth,user_id) OVERRIDING SYSTEM VALUE
 VALUES (-202610091,'https://fcm.googleapis.com/__cpm_rls_before',repeat('a',87),repeat('b',22),'a0c01009-2222-4222-8222-222222222222')$$,'rows','1');
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"role":"authenticated","sub":"a0c01009-1111-4111-8111-111111111111"}',true);
SELECT pg_temp.rls_check('BEFORE: A reads B profile',
 $$SELECT count(*) FROM public.profiles WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'value','1');
SELECT pg_temp.rls_check('BEFORE: A cannot promote role',
 $$UPDATE public.profiles SET role='staff' WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'deny','42501');
SELECT pg_temp.rls_check('BEFORE: A cannot read B bookmarks',
 $$SELECT count(*) FROM public.bookmarks WHERE id=-202610092$$,'value','0');
SELECT pg_temp.rls_check('BEFORE: A submits to closed competition',
 $$INSERT INTO public.inscricoes(id,competition_id,nome,tag,capitao,jogadores,status)
 VALUES(-202610091,'__cpm_rls_test_closed','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]','pendente')$$,'rows','1');
RESET ROLE;
SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) AS tests FROM pg_temp.rls_results r;
ROLLBACK;
