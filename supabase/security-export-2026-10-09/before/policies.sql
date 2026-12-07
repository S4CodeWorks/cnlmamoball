-- Reference export only. Do not execute on the existing database.
-- CPM MamoBall / 2026-10-09 / extracted via Supabase MCP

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
  WITH CHECK ((status = 'pendente'::text));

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
  AS PERMISSIVE FOR SELECT TO "public"
  USING (true);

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

CREATE POLICY "allow authenticated read profiles" ON "public"."profiles"
  AS PERMISSIVE FOR SELECT TO "authenticated"
  USING (true);

CREATE POLICY "superadmin manage profiles" ON "public"."profiles"
  AS PERMISSIVE FOR ALL TO "public"
  USING ((auth.jwt() IS NULL))
  WITH CHECK ((auth.jwt() IS NULL));

CREATE POLICY "user update own profile" ON "public"."profiles"
  AS PERMISSIVE FOR UPDATE TO "authenticated"
  USING ((auth.uid() = id))
  WITH CHECK ((auth.uid() = id));

CREATE POLICY "anyone can subscribe" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR INSERT TO "anon", "authenticated"
  WITH CHECK (true);

CREATE POLICY "anyone can unsubscribe by endpoint" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR DELETE TO "anon", "authenticated"
  USING (true);

CREATE POLICY "anyone can update own subscription by endpoint" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR UPDATE TO "anon", "authenticated"
  USING (true)
  WITH CHECK (true);

CREATE POLICY "staff can read subscriptions to broadcast" ON "public"."push_subscriptions"
  AS PERMISSIVE FOR SELECT TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role = 'staff'::text)))));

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

