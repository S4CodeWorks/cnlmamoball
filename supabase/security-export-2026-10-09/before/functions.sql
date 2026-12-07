-- Reference export only. Do not execute on the existing database.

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


-- Owner: postgres; ACL: {=X/postgres,postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.delete_my_account()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  -- Deleta o usuário do Auth — cascateia para profiles e bookmarks automaticamente
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$function$


-- Owner: postgres; ACL: {=X/postgres,postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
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


-- Owner: postgres; ACL: {=X/postgres,postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
CREATE OR REPLACE FUNCTION public.lock_role_changes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.jwt() IS NOT NULL THEN
      RAISE EXCEPTION
        'Alteração de cargo não permitida via API. '
        'Use o SQL Editor do Supabase.';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$


-- Owner: postgres; ACL: {=X/postgres,postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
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

