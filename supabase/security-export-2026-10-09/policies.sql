-- Current definitions after hardening. Reference export; not a migration.

ALTER TABLE "public"."announcement_reads" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."announcement_reads" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."announcements" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."announcements" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."bookmarks" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."bookmarks" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."club_competitions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."club_competitions" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."clubs" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."clubs" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."competition_bracket_ties" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."competition_bracket_ties" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."competitions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."competitions" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."inscricoes" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."inscricoes" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."matches" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."matches" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."news" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."news" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."player_competitions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."player_competitions" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."players" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."players" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."profiles" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."push_subscriptions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."push_subscriptions" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."scorers" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."scorers" FORCE ROW LEVEL SECURITY;

ALTER TABLE "public"."standings" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."standings" FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets_analytics" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets_analytics" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets_vectors" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."buckets_vectors" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."migrations" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."migrations" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."objects" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."objects" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."s3_multipart_uploads" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."s3_multipart_uploads" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."s3_multipart_uploads_parts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."s3_multipart_uploads_parts" NO FORCE ROW LEVEL SECURITY;

ALTER TABLE "storage"."vector_indexes" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "storage"."vector_indexes" NO FORCE ROW LEVEL SECURITY;

CREATE POLICY "own announcement read deletion" ON "public"."announcement_reads"
  AS PERMISSIVE FOR DELETE TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) = user_id));

CREATE POLICY "own announcement reads" ON "public"."announcement_reads"
  AS PERMISSIVE FOR SELECT TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) = user_id));

CREATE POLICY "own published announcement insert" ON "public"."announcement_reads"
  AS PERMISSIVE FOR INSERT TO "authenticated"
  WITH CHECK (((( SELECT auth.uid() AS uid) = user_id) AND (EXISTS ( SELECT 1
   FROM announcements a
  WHERE ((a.id = announcement_reads.announcement_id) AND (a.published_at IS NOT NULL) AND (a.published_at <= now()))))));

CREATE POLICY "own published announcement update" ON "public"."announcement_reads"
  AS PERMISSIVE FOR UPDATE TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) = user_id))
  WITH CHECK (((( SELECT auth.uid() AS uid) = user_id) AND (EXISTS ( SELECT 1
   FROM announcements a
  WHERE ((a.id = announcement_reads.announcement_id) AND (a.published_at IS NOT NULL) AND (a.published_at <= now()))))));

CREATE POLICY "public published announcements" ON "public"."announcements"
  AS PERMISSIVE FOR SELECT TO "anon", "authenticated"
  USING (((published_at IS NOT NULL) AND (published_at <= now())));

CREATE POLICY "staff manage announcements" ON "public"."announcements"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = ( SELECT auth.uid() AS uid))) = 'staff'::text));

CREATE POLICY "user manage own bookmarks" ON "public"."bookmarks"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((auth.uid() = user_id))
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "public read club_competitions" ON "public"."club_competitions"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage club_competitions" ON "public"."club_competitions"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read clubs" ON "public"."clubs"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage clubs" ON "public"."clubs"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read competition bracket" ON "public"."competition_bracket_ties"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage competition bracket" ON "public"."competition_bracket_ties"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read competitions" ON "public"."competitions"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage competitions" ON "public"."competitions"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "authenticated submit inscricao" ON "public"."inscricoes"
  AS PERMISSIVE FOR INSERT TO "authenticated"
  WITH CHECK (((submitted_by = ( SELECT auth.uid() AS uid)) AND (status = 'pendente'::text) AND (reviewed_at IS NULL) AND (EXISTS ( SELECT 1
   FROM competitions c
  WHERE ((c.id = inscricoes.competition_id) AND (c.status = 'inscricoes'::text)))) AND (jsonb_typeof(jogadores) = 'array'::text) AND ((jsonb_array_length(jogadores) >= 1) AND (jsonb_array_length(jogadores) <= 100)) AND (octet_length((jogadores)::text) <= 65536) AND (octet_length(roster) <= 16384)));

CREATE POLICY "staff manage inscricoes" ON "public"."inscricoes"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read matches" ON "public"."matches"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage matches" ON "public"."matches"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read news" ON "public"."news"
  AS PERMISSIVE FOR SELECT TO "anon", "authenticated"
  USING ((published = true));

CREATE POLICY "staff manage news" ON "public"."news"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read player_competitions" ON "public"."player_competitions"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage player_competitions" ON "public"."player_competitions"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read players" ON "public"."players"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage players" ON "public"."players"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "read own profile" ON "public"."profiles"
  AS PERMISSIVE FOR SELECT TO "authenticated"
  USING ((id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "user update own profile" ON "public"."profiles"
  AS PERMISSIVE FOR UPDATE TO "authenticated"
  USING ((auth.uid() = id))
  WITH CHECK ((auth.uid() = id));

CREATE POLICY "staff can read subscriptions to broadcast" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR SELECT TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'staff'::text)))));

CREATE POLICY "staff delete expired subscriptions" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR DELETE TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM profiles
  WHERE ((profiles.id = ( SELECT auth.uid() AS uid)) AND (profiles.role = 'staff'::text)))));

CREATE POLICY "public read scorers" ON "public"."scorers"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage scorers" ON "public"."scorers"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "public read standings" ON "public"."standings"
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

CREATE POLICY "staff manage standings" ON "public"."standings"
  AS PERMISSIVE FOR ALL TO "authenticated"
  USING ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text))
  WITH CHECK ((( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text));

CREATE POLICY "logos public read" ON "storage"."objects"
  AS PERMISSIVE FOR SELECT TO "public"
  USING ((bucket_id = 'logos'::text));

CREATE POLICY "logos staff delete" ON "storage"."objects"
  AS PERMISSIVE FOR DELETE TO "authenticated"
  USING (((bucket_id = 'logos'::text) AND (( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text)));

CREATE POLICY "logos staff update" ON "storage"."objects"
  AS PERMISSIVE FOR UPDATE TO "authenticated"
  USING (((bucket_id = 'logos'::text) AND (( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text)));

CREATE POLICY "logos staff upload" ON "storage"."objects"
  AS PERMISSIVE FOR INSERT TO "authenticated"
  WITH CHECK (((bucket_id = 'logos'::text) AND (( SELECT profiles.role
   FROM profiles
  WHERE (profiles.id = auth.uid())) = 'staff'::text)));
