-- Concatenate security-fixtures.sql before this file. ROLLBACK is mandatory.
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims','{"role":"anon"}',true);
SELECT pg_temp.rls_check('anonymous cannot read draft',
 $$SELECT count(*) FROM public.news WHERE id='__cpm_rls_test_draft'$$,'value','0');
SELECT pg_temp.rls_check('anonymous reads published news',
 $$SELECT count(*) FROM public.news WHERE id='__cpm_rls_test_public'$$,'value','1');
SELECT pg_temp.rls_check('anonymous cannot read profiles',
 $$SELECT nick FROM public.profiles WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'deny','42501');
SELECT pg_temp.rls_check('no anonymous table has TRUNCATE',
 $$SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND has_table_privilege(current_user,c.oid,'TRUNCATE')$$,'value','0');
SELECT pg_temp.rls_check('anonymous cannot call account deletion',
 $$SELECT public.delete_my_account()$$,'deny','42501');
SELECT pg_temp.rls_check('anonymous cannot insert direct push',
 $$INSERT INTO public.push_subscriptions(endpoint,p256dh,auth,user_id) VALUES ('https://fcm.googleapis.com/__cpm_rls_forged',repeat('a',87),repeat('b',22),'a0c01009-2222-4222-8222-222222222222')$$,'deny','42501');
SELECT pg_temp.rls_check('anonymous can register push with capability',
 $$SELECT public.register_push_subscription('https://fcm.googleapis.com/__cpm_rls_guest',repeat('a',87),repeat('b',22),repeat('a',64))$$,'ok');
SELECT pg_temp.rls_check('anonymous can refresh own push',
 $$SELECT public.register_push_subscription('https://fcm.googleapis.com/__cpm_rls_guest',repeat('c',87),repeat('d',22),repeat('a',64))$$,'ok');
SELECT pg_temp.rls_check('wrong capability cannot overwrite push',
 $$SELECT public.register_push_subscription('https://fcm.googleapis.com/__cpm_rls_guest',repeat('a',87),repeat('b',22),repeat('b',64))$$,'deny','42501');
SELECT pg_temp.rls_check('wrong capability cannot delete push',
 $$SELECT public.unregister_push_subscription('https://fcm.googleapis.com/__cpm_rls_guest',repeat('b',64))$$,'bool','false');
SELECT pg_temp.rls_check('push rejects internal endpoint',
 $$SELECT public.register_push_subscription('https://127.0.0.1/internal',repeat('a',87),repeat('b',22),repeat('a',64))$$,'deny','22023');
SELECT pg_temp.rls_check('push rejects weak capability',
 $$SELECT public.register_push_subscription('https://fcm.googleapis.com/__cpm_rls_weak',repeat('a',87),repeat('b',22),'weak')$$,'deny','22023');
RESET ROLE;
SELECT pg_temp.rls_check('guest ownership is server-derived NULL',
 $$SELECT user_id IS NULL FROM public.push_subscriptions WHERE endpoint='https://fcm.googleapis.com/__cpm_rls_guest'$$,'bool','true');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"role":"authenticated","sub":"a0c01009-1111-4111-8111-111111111111"}',true);
SELECT pg_temp.rls_check('A reads own profile',
 $$SELECT count(*) FROM public.profiles WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'value','1');
SELECT pg_temp.rls_check('A cannot read B profile',
 $$SELECT count(*) FROM public.profiles WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'value','0');
SELECT pg_temp.rls_check('A can update own nick',
 $$UPDATE public.profiles SET nick='RLS New Nick' WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'rows','1');
SELECT pg_temp.rls_check('A cannot update B nick',
 $$UPDATE public.profiles SET nick='Forged' WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'rows','0');
SELECT pg_temp.rls_check('A cannot promote role',
 $$UPDATE public.profiles SET role='staff' WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot create staff profile',
 $$INSERT INTO public.profiles(id,nick,role) VALUES ('a0c01009-4444-4444-8444-444444444444','Forged','staff')$$,'deny','42501');
SELECT pg_temp.rls_check('no authenticated table has TRUNCATE',
 $$SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND has_table_privilege(current_user,c.oid,'TRUNCATE')$$,'value','0');
SELECT pg_temp.rls_check('A cannot read draft',
 $$SELECT count(*) FROM public.news WHERE id='__cpm_rls_test_draft'$$,'value','0');
SELECT pg_temp.rls_check('A cannot publish news',
 $$UPDATE public.news SET published=true WHERE id='__cpm_rls_test_draft'$$,'rows','0');
SELECT pg_temp.rls_check('A cannot read B bookmark',
 $$SELECT count(*) FROM public.bookmarks WHERE id=-202610092$$,'value','0');
SELECT pg_temp.rls_check('A cannot transfer bookmark ownership',
 $$UPDATE public.bookmarks SET user_id='a0c01009-2222-4222-8222-222222222222' WHERE id=-202610091$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot forge B bookmark',
 $$INSERT INTO public.bookmarks(id,user_id,key) VALUES(-202610093,'a0c01009-2222-4222-8222-222222222222','club:forged')$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot delete B bookmark',
 $$DELETE FROM public.bookmarks WHERE id=-202610092$$,'rows','0');
SELECT pg_temp.rls_check('A can register authenticated push',
 $$SELECT public.register_push_subscription('https://fcm.googleapis.com/__cpm_rls_authenticated',repeat('a',87),repeat('b',22),repeat('c',64))$$,'ok');
SELECT pg_temp.rls_check('A cannot enumerate push endpoints',
 $$SELECT count(endpoint) FROM public.push_subscriptions WHERE endpoint LIKE 'https://fcm.googleapis.com/__cpm_rls_%'$$,'value','0');
SELECT pg_temp.rls_check('capability hashes are not readable',
 $$SELECT capability_hash FROM public.push_subscriptions WHERE endpoint='https://fcm.googleapis.com/__cpm_rls_guest'$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot reattribute via direct update',
 $$UPDATE public.push_subscriptions SET user_id='a0c01009-2222-4222-8222-222222222222' WHERE endpoint='https://fcm.googleapis.com/__cpm_rls_authenticated'$$,'deny','42501');
SELECT pg_temp.rls_check('A can submit to open competition',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,status) VALUES('__cpm_rls_test_open','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]','pendente')$$,'rows','1');
SELECT pg_temp.rls_check('A cannot submit to closed competition',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,status) VALUES('__cpm_rls_test_closed','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]','pendente')$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot spoof submission author',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,submitted_by) VALUES('__cpm_rls_test_open','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]','a0c01009-2222-4222-8222-222222222222')$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot supply reviewed_at',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,reviewed_at) VALUES('__cpm_rls_test_open','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]',now())$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot self-approve submission',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,status) VALUES('__cpm_rls_test_open','RLS Test','TEST','Test Captain','[{"nick":"Test","game_id":"123"}]','aprovado')$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot submit empty roster',
 $$INSERT INTO public.inscricoes(competition_id,nome,tag,capitao,jogadores,status) VALUES('__cpm_rls_test_open','RLS Test','TEST','Test Captain','[]','pendente')$$,'deny','42501');
SELECT pg_temp.rls_check('A cannot read staff-only submissions',
 $$SELECT count(*) FROM public.inscricoes WHERE competition_id='__cpm_rls_test_open'$$,'value','0');
RESET ROLE;
SELECT pg_temp.rls_check('authenticated push derives A ownership',
 $$SELECT user_id::text FROM public.push_subscriptions WHERE endpoint='https://fcm.googleapis.com/__cpm_rls_authenticated'$$,'value','a0c01009-1111-4111-8111-111111111111');
SELECT pg_temp.rls_check('submission derives A ownership',
 $$SELECT submitted_by::text FROM public.inscricoes WHERE competition_id='__cpm_rls_test_open'$$,'value','a0c01009-1111-4111-8111-111111111111');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"role":"authenticated","sub":"a0c01009-3333-4333-8333-333333333333"}',true);
SELECT pg_temp.rls_check('staff reads draft',
 $$SELECT count(*) FROM public.news WHERE id='__cpm_rls_test_draft'$$,'value','1');
SELECT pg_temp.rls_check('staff can edit news',
 $$UPDATE public.news SET body='SYNTHETIC EDIT' WHERE id='__cpm_rls_test_draft'$$,'rows','1');
SELECT pg_temp.rls_check('staff reads broadcast endpoints',
 $$SELECT count(endpoint) FROM public.push_subscriptions WHERE endpoint IN ('https://fcm.googleapis.com/__cpm_rls_guest','https://fcm.googleapis.com/__cpm_rls_authenticated')$$,'value','2');
SELECT pg_temp.rls_check('staff cannot read push capability hashes',
 $$SELECT capability_hash FROM public.push_subscriptions WHERE endpoint='https://fcm.googleapis.com/__cpm_rls_guest'$$,'deny','42501');
SELECT pg_temp.rls_check('staff can review submission',
 $$UPDATE public.inscricoes SET status='aprovado',reviewed_at=now() WHERE competition_id='__cpm_rls_test_open'$$,'rows','1');
SELECT pg_temp.rls_check('staff cannot rewrite submission author',
 $$UPDATE public.inscricoes SET submitted_by='a0c01009-2222-4222-8222-222222222222' WHERE competition_id='__cpm_rls_test_open'$$,'deny','42501');
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','',true);
SELECT pg_temp.rls_check('missing JWT cannot read B profile',
 $$SELECT count(*) FROM public.profiles WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'value','0');
SELECT pg_temp.rls_check('missing JWT cannot update B profile',
 $$UPDATE public.profiles SET nick='Forged' WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'rows','0');
SELECT set_config('request.jwt.claims','{"role":"authenticated","sub":"a0c01009-1111-4111-8111-111111111111"}',true);
SELECT pg_temp.rls_check('A can delete own synthetic account',
 $$SELECT public.delete_my_account()$$,'ok');
RESET ROLE;
SELECT pg_temp.rls_check('A account deleted',
 $$SELECT count(*) FROM auth.users WHERE id='a0c01009-1111-4111-8111-111111111111'$$,'value','0');
SELECT pg_temp.rls_check('B account unaffected',
 $$SELECT count(*) FROM auth.users WHERE id='a0c01009-2222-4222-8222-222222222222'$$,'value','1');
SELECT pg_temp.rls_check('deleted account leaves submission unattributed',
 $$SELECT submitted_by IS NULL FROM public.inscricoes WHERE competition_id='__cpm_rls_test_open'$$,'bool','true');
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims','{"role":"anon"}',true);
SELECT pg_temp.rls_check('guest can remove own push with capability',
 $$SELECT public.unregister_push_subscription('https://fcm.googleapis.com/__cpm_rls_guest',repeat('a',64))$$,'bool','true');
RESET ROLE;
SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) AS tests FROM pg_temp.rls_results r;
ROLLBACK;
