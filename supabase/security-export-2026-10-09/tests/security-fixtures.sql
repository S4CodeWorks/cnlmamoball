BEGIN;
SET LOCAL statement_timeout = '30s';
SET LOCAL lock_timeout = '3s';
-- All fixtures are synthetic and transaction-local. No real records are targeted.
INSERT INTO auth.users (id,raw_user_meta_data) VALUES
 ('a0c01009-1111-4111-8111-111111111111','{"nick":"RLS Test A"}'),
 ('a0c01009-2222-4222-8222-222222222222','{"nick":"RLS Test B"}'),
 ('a0c01009-3333-4333-8333-333333333333','{"nick":"RLS Test Staff"}');
UPDATE public.profiles SET role='staff' WHERE id='a0c01009-3333-4333-8333-333333333333';
INSERT INTO public.competitions (id,nome,edicao,status) VALUES
 ('__cpm_rls_test_open','RLS Test Open','test','inscricoes'),
 ('__cpm_rls_test_closed','RLS Test Closed','test','encerrado');
INSERT INTO public.news (id,title,date_str,published,body) VALUES
 ('__cpm_rls_test_draft','RLS test draft','test',false,'SYNTHETIC'),
 ('__cpm_rls_test_public','RLS test published','test',true,'SYNTHETIC');
INSERT INTO public.bookmarks (id,user_id,key) VALUES
 (-202610091,'a0c01009-1111-4111-8111-111111111111','club:rls-test-a'),
 (-202610092,'a0c01009-2222-4222-8222-222222222222','club:rls-test-b');
CREATE TEMP TABLE rls_results (name text, passed boolean, detail text);
GRANT SELECT,INSERT ON rls_results TO anon,authenticated;
CREATE FUNCTION pg_temp.rls_check(label text,query text,mode text,expected text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE actual text; affected bigint; code text; ok boolean;
BEGIN
  BEGIN
    IF mode IN ('value','bool') THEN
      EXECUTE query INTO actual;
      ok := actual IS NOT DISTINCT FROM expected;
    ELSE
      EXECUTE query;
      GET DIAGNOSTICS affected = ROW_COUNT;
      actual := affected::text;
      ok := CASE WHEN mode='deny' THEN false WHEN mode='rows' THEN actual=expected ELSE true END;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS code=RETURNED_SQLSTATE;
    actual := 'SQLSTATE ' || code;
    ok := mode='deny' AND code = expected;
  END;
  INSERT INTO pg_temp.rls_results VALUES(label,ok,actual);
END;
$$;
GRANT EXECUTE ON FUNCTION pg_temp.rls_check(text,text,text,text) TO anon,authenticated;
