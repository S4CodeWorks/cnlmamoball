-- Current functions; reference export only.

-- Owner: postgres; ACL: {postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.cpm_search(search_kind text, search_query text DEFAULT ''::text, page_size integer DEFAULT 5, page_offset integer DEFAULT 0)
 RETURNS TABLE(kind text, id text, title text, subtitle text, club_id text, game_id text, image text, tag text, date_str text, total_count bigint)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
 SET "pg_trgm.word_similarity_threshold" TO '0.65'
AS $function$
declare
  q text := public.cpm_search_normalize(pg_catalog.left(search_query, 120));
  terms text[];
  pattern text;
  take integer := greatest(1, least(coalesce(page_size, 5), 50));
  skip integer := greatest(0, least(coalesce(page_offset, 0), 10000));
begin
  if search_kind not in ('Club', 'Player', 'News') or search_kind is null then
    raise exception 'Invalid search category' using errcode = '22023';
  end if;
  q := pg_catalog.regexp_replace(q, '^#', '');
  if q = '' and search_kind <> 'Club' then return; end if;
  terms := pg_catalog.regexp_split_to_array(q, '\s+');
  -- LIKE special characters are literal user input, never filter syntax.
  pattern := '%' || pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(q, chr(92), chr(92)||chr(92)), '%', chr(92)||'%'), '_', chr(92)||'_') || '%';
  return query
  with source as (
    select 'Club'::text k, c.id::text entity_id, c.nome label, c.tag secondary,
      c.id::text cid, null::text gid, c.logo_url img, c.tag entity_tag, null::text as entity_date,
      public.cpm_search_normalize(c.nome) a, public.cpm_search_normalize(c.tag) b,
      c.created_at created
    from public.clubs c where search_kind = 'Club'
    union all
    select 'Player', p.id::text, p.nick, c.nome, p.club_id::text, p.game_id,
      c.logo_url, c.tag, null::text,
      public.cpm_search_normalize(p.nick), public.cpm_search_normalize(p.game_id), p.created_at
    from public.players p join public.clubs c on c.id = p.club_id where search_kind = 'Player'
    union all
    select 'News', n.id::text, n.title, n.tag, null::text, null::text, n.img, n.tag, n.date_str,
      public.cpm_search_normalize(n.title), ''::text, n.created_at
    from public.news n where search_kind = 'News' and n.published = true
  ), matched as (
    select s.*,
      case when a = q or (b <> '' and b = q) then 1000
        when pg_catalog.starts_with(a, q) or (b <> '' and pg_catalog.starts_with(b, q)) then 700
        when a like pattern escape E'\\' or (b <> '' and b like pattern escape E'\\') then 500
        when not exists (select 1 from pg_catalog.unnest(terms) t where pg_catalog.strpos(a || ' ' || b, t) = 0) then 400
        else 100 end + greatest(extensions.word_similarity(q, a), extensions.word_similarity(q, b)) as relevance
    from source s
    where q = '' or a like pattern escape E'\\' or b like pattern escape E'\\'
      or not exists (select 1 from pg_catalog.unnest(terms) t where pg_catalog.strpos(a || ' ' || b, t) = 0)
      or (pg_catalog.length(q) >= 3 and (q operator(extensions.<%) a or (b <> '' and q operator(extensions.<%) b)))
  )
  select m.k, m.entity_id, m.label, m.secondary, m.cid, m.gid, m.img, m.entity_tag, m.entity_date, count(*) over ()
  from matched m
  order by m.relevance desc, case when search_kind = 'News' then m.created end desc,
    m.a, m.entity_id
  limit take offset skip;
end;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.cpm_search_normalize(value text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE PARALLEL SAFE
 SET search_path TO ''
AS $function$
  select pg_catalog.regexp_replace(pg_catalog.lower(extensions.unaccent('extensions.unaccent'::regdictionary, pg_catalog.btrim(coalesce(value, '')))), '\s+', ' ', 'g');
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.delete_my_account()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  -- Deleta o usuário do Auth — cascateia para profiles e bookmarks automaticamente
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, nick, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'nick',
    'torcedor'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.lock_inscricao_author()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF NEW.submitted_by IS DISTINCT FROM OLD.submitted_by
    AND current_user IN ('anon','authenticated') THEN
    RAISE EXCEPTION 'Autoria da inscrição é imutável' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.lock_role_changes()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
    AND current_user NOT IN ('postgres','supabase_admin','service_role') THEN
    RAISE EXCEPTION 'Alteração de cargo exige administração autorizada'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.register_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_capability text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE affected integer;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[a-f0-9]{64}$'
    OR p_endpoint IS NULL OR char_length(p_endpoint) > 4096
    OR p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[^[:space:]]+$'
    OR p_p256dh IS NULL OR p_p256dh !~ '^[A-Za-z0-9_-]{80,100}={0,2}$'
    OR p_auth IS NULL OR p_auth !~ '^[A-Za-z0-9_-]{20,30}={0,2}$' THEN
    RAISE EXCEPTION 'Assinatura push inválida' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.push_subscriptions (endpoint,p256dh,auth,user_id,capability_hash)
    VALUES (p_endpoint,p_p256dh,p_auth,auth.uid(),
      pg_catalog.encode(extensions.digest(p_capability,'sha256'),'hex'))
    ON CONFLICT (endpoint) DO UPDATE SET
      p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, user_id = EXCLUDED.user_id
    WHERE public.push_subscriptions.capability_hash = EXCLUDED.capability_hash;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN
    RAISE EXCEPTION 'Assinatura pertence a outro navegador' USING ERRCODE = '42501';
  END IF;
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$


-- Owner: postgres; ACL: {postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.unregister_push_subscription(p_endpoint text, p_capability text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE affected integer;
BEGIN
  IF p_capability IS NULL OR p_capability !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'Credencial push inválida' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.push_subscriptions
    WHERE endpoint = p_endpoint AND capability_hash =
      pg_catalog.encode(extensions.digest(p_capability,'sha256'),'hex');
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected = 1;
END;
$function$
