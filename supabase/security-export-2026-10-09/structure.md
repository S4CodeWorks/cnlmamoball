# Estrutura atual após correção de RLS

Projeto: edqstqzsauqxvlolarzp. Extração: 2026-10-09T18:14:59.794Z.

Metadados sem registros. Não é dump restaurável. Storage e detalhes completos em metadata.json.

## public.announcement_reads

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| user_id | uuid | NO |  |
| announcement_id | uuid | NO |  |
| read_at | timestamptz | NO | now() |

```sql
announcement_reads_announcement_id_fkey: FOREIGN KEY (announcement_id) REFERENCES announcements(id) ON DELETE CASCADE
announcement_reads_pkey: PRIMARY KEY (user_id, announcement_id)
announcement_reads_user_id_fkey: FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
```

## public.announcements

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() |
| title | text | NO |  |
| excerpt | text | NO | ''::text |
| body | text | NO |  |
| destination | text | YES |  |
| destination_id | text | YES |  |
| published_at | timestamptz | YES |  |
| created_at | timestamptz | NO | now() |
| created_by | uuid | YES | auth.uid() |

```sql
announcement_destination_shape: CHECK ((destination IS NOT NULL OR destination_id IS NULL) AND ((destination <> ALL (ARRAY['club'::text, 'article'::text])) OR destination_id IS NOT NULL))
announcements_body_check: CHECK (length(TRIM(BOTH FROM body)) >= 1 AND length(TRIM(BOTH FROM body)) <= 12000)
announcements_created_by_fkey: FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL
announcements_destination_check: CHECK (destination = ANY (ARRAY['jogos'::text, 'tournaments'::text, 'club'::text, 'article'::text, 'subscription'::text, 'rules'::text, 'saved'::text]))
announcements_destination_id_check: CHECK (length(destination_id) <= 120)
announcements_excerpt_check: CHECK (length(excerpt) <= 320)
announcements_pkey: PRIMARY KEY (id)
announcements_title_check: CHECK (length(TRIM(BOTH FROM title)) >= 1 AND length(TRIM(BOTH FROM title)) <= 160)
```

## public.bookmarks

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO | nextval('bookmarks_id_seq'::regclass) |
| user_id | uuid | NO |  |
| key | text | NO |  |
| created_at | timestamptz | YES | now() |

```sql
bookmarks_pkey: PRIMARY KEY (id)
bookmarks_user_id_fkey: FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
bookmarks_user_id_key_key: UNIQUE (user_id, key)
```

## public.club_competitions

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| club_id | text | NO |  |
| competition_id | text | NO |  |

```sql
club_competitions_club_id_fkey: FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
club_competitions_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
club_competitions_pkey: PRIMARY KEY (club_id, competition_id)
```

## public.clubs

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | text | NO |  |
| nome | text | NO |  |
| tag | text | NO |  |
| color | text | NO | '#666666'::text |
| color2 | text | NO | '#ffffff'::text |
| created_at | timestamptz | YES | now() |
| logo_url | text | YES |  |

```sql
clubs_nome_length: CHECK (char_length(nome) >= 2 AND char_length(nome) <= 64)
clubs_pkey: PRIMARY KEY (id)
clubs_tag_length: CHECK (char_length(tag) >= 2 AND char_length(tag) <= 8)
```

## public.competition_bracket_ties

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() |
| competition_id | text | NO |  |
| stage_order | int4 | NO |  |
| stage_name | text | NO |  |
| tie_order | int4 | NO |  |
| home_club_id | text | YES |  |
| away_club_id | text | YES |  |
| home_source_tie_id | uuid | YES |  |
| away_source_tie_id | uuid | YES |  |
| first_leg_match_id | int8 | YES |  |
| second_leg_match_id | int8 | YES |  |
| is_bye | bool | NO | false |
| created_at | timestamptz | NO | now() |

```sql
competition_bracket_ties_away_club_id_fkey: FOREIGN KEY (away_club_id) REFERENCES clubs(id) ON DELETE RESTRICT
competition_bracket_ties_away_source_tie_id_competition_id_fkey: FOREIGN KEY (away_source_tie_id, competition_id) REFERENCES competition_bracket_ties(id, competition_id) ON DELETE RESTRICT
competition_bracket_ties_check: CHECK (first_leg_match_id IS DISTINCT FROM second_leg_match_id)
competition_bracket_ties_check1: CHECK (NOT is_bye AND num_nonnulls(home_club_id, home_source_tie_id) = 1 AND num_nonnulls(away_club_id, away_source_tie_id) = 1 OR is_bye AND first_leg_match_id IS NULL AND second_leg_match_id IS NULL AND (home_club_id IS NOT NULL AND home_source_tie_id IS NULL AND away_club_id IS NULL AND away_source_tie_id IS NULL OR away_club_id IS NOT NULL AND away_source_tie_id IS NULL AND home_club_id IS NULL AND home_source_tie_id IS NULL))
competition_bracket_ties_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
competition_bracket_ties_competition_id_stage_order_tie_ord_key: UNIQUE (competition_id, stage_order, tie_order)
competition_bracket_ties_first_leg_match_id_fkey: FOREIGN KEY (first_leg_match_id) REFERENCES matches(id) ON DELETE SET NULL
competition_bracket_ties_home_club_id_fkey: FOREIGN KEY (home_club_id) REFERENCES clubs(id) ON DELETE RESTRICT
competition_bracket_ties_home_source_tie_id_competition_id_fkey: FOREIGN KEY (home_source_tie_id, competition_id) REFERENCES competition_bracket_ties(id, competition_id) ON DELETE RESTRICT
competition_bracket_ties_id_competition_id_key: UNIQUE (id, competition_id)
competition_bracket_ties_pkey: PRIMARY KEY (id)
competition_bracket_ties_second_leg_match_id_fkey: FOREIGN KEY (second_leg_match_id) REFERENCES matches(id) ON DELETE SET NULL
competition_bracket_ties_stage_name_check: CHECK (char_length(stage_name) >= 2 AND char_length(stage_name) <= 48)
competition_bracket_ties_stage_order_check: CHECK (stage_order > 0)
competition_bracket_ties_tie_order_check: CHECK (tie_order > 0)
```

## public.competitions

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | text | NO |  |
| nome | text | NO |  |
| edicao | text | NO |  |
| status | text | NO | 'planejado'::text |
| rodada_atual | int4 | NO | 0 |
| total_rodadas | int4 | NO | 22 |
| created_at | timestamptz | YES | now() |
| classification_format | text | NO | 'league'::text |

```sql
competitions_classification_format_check: CHECK (classification_format = ANY (ARRAY['league'::text, 'knockout_single'::text, 'knockout_two_leg'::text]))
competitions_pkey: PRIMARY KEY (id)
competitions_status_check: CHECK (status = ANY (ARRAY['planejado'::text, 'inscricoes'::text, 'em_andamento'::text, 'encerrado'::text]))
```

## public.inscricoes

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO | nextval('inscricoes_id_seq'::regclass) |
| competition_id | text | NO |  |
| nome | text | NO |  |
| tag | text | NO |  |
| capitao | text | NO |  |
| roster | text | NO | ''::text |
| status | text | NO | 'pendente'::text |
| created_at | timestamptz | YES | now() |
| jogadores | jsonb | NO | '[]'::jsonb |
| capitao_game_id | text | NO | ''::text |
| capitao_discord | text | NO | ''::text |
| reviewed_at | timestamptz | YES |  |
| submitted_by | uuid | YES | auth.uid() |

```sql
inscricoes_capitao_length: CHECK (char_length(capitao) >= 2 AND char_length(capitao) <= 32)
inscricoes_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
inscricoes_nome_length: CHECK (char_length(nome) >= 2 AND char_length(nome) <= 64)
inscricoes_pkey: PRIMARY KEY (id)
inscricoes_status_check: CHECK (status = ANY (ARRAY['pendente'::text, 'aprovado'::text, 'recusado'::text]))
inscricoes_submitted_by_fkey: FOREIGN KEY (submitted_by) REFERENCES auth.users(id) ON DELETE SET NULL
inscricoes_tag_length: CHECK (char_length(tag) >= 2 AND char_length(tag) <= 8)
```

## public.matches

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO | nextval('matches_id_seq'::regclass) |
| competition_id | text | NO |  |
| home_id | text | NO |  |
| away_id | text | NO |  |
| score_h | int4 | YES |  |
| score_a | int4 | YES |  |
| status | text | NO | 'agendado'::text |
| rodada | int4 | NO |  |
| date_str | text | NO |  |
| stage | text | NO |  |
| created_at | timestamptz | YES | now() |
| is_wo | bool | YES | false |
| home_scorers | jsonb | NO | '[]'::jsonb |
| away_scorers | jsonb | NO | '[]'::jsonb |
| finalized_at | timestamptz | YES |  |
| scheduled_at | timestamptz | YES |  |

```sql
matches_away_id_fkey: FOREIGN KEY (away_id) REFERENCES clubs(id)
matches_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
matches_home_id_fkey: FOREIGN KEY (home_id) REFERENCES clubs(id)
matches_pkey: PRIMARY KEY (id)
matches_status_check: CHECK (status = ANY (ARRAY['agendado'::text, 'ao_vivo'::text, 'finalizado'::text]))
```

## public.news

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | text | NO | (gen_random_uuid())::text |
| title | text | NO |  |
| excerpt | text | NO | ''::text |
| tag | text | NO | 'Liga'::text |
| date_str | text | NO |  |
| read_time | text | NO | '3 min'::text |
| author | text | NO | 'Redação CFM'::text |
| img | text | NO | ''::text |
| published | bool | NO | true |
| created_at | timestamptz | YES | now() |
| body | text | NO | ''::text |
| category | text | NO | 'noticia'::text |
| match_id | int8 | YES |  |
| competition_id | text | YES |  |

```sql
news_category_check: CHECK (category = ANY (ARRAY['noticia'::text, 'inscricoes'::text, 'comunicado'::text, 'resultado'::text]))
news_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE SET NULL
news_match_id_fkey: FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE SET NULL
news_pkey: PRIMARY KEY (id)
```

## public.player_competitions

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| player_id | uuid | NO |  |
| competition_id | text | NO |  |

```sql
player_competitions_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
player_competitions_pkey: PRIMARY KEY (player_id, competition_id)
player_competitions_player_id_fkey: FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
```

## public.players

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() |
| club_id | text | NO |  |
| nick | text | NO |  |
| game_id | text | NO |  |
| discord | text | YES |  |
| is_captain | bool | NO | false |
| created_at | timestamptz | YES | now() |
| posicao | text | YES |  |

```sql
players_club_id_fkey: FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
players_game_id_unique: UNIQUE (game_id)
players_gameid_length: CHECK (char_length(game_id) >= 1 AND char_length(game_id) <= 64)
players_nick_length: CHECK (char_length(nick) >= 2 AND char_length(nick) <= 32)
players_pkey: PRIMARY KEY (id)
players_posicao_check: CHECK (posicao IS NULL OR (posicao = ANY (ARRAY['GK'::text, 'VL'::text, 'PV/ATK'::text, 'MC'::text])))
```

## public.profiles

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | uuid | NO |  |
| nick | text | YES |  |
| role | text | NO | 'torcedor'::text |
| created_at | timestamptz | YES | now() |

```sql
profiles_id_fkey: FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
profiles_nick_length: CHECK (nick IS NULL OR char_length(nick) >= 2 AND char_length(nick) <= 32)
profiles_pkey: PRIMARY KEY (id)
profiles_role_check: CHECK (role = ANY (ARRAY['torcedor'::text, 'jogador'::text, 'staff'::text]))
```

## public.push_subscriptions

Owner: postgres. RLS: True. FORCE RLS: False.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO |  |
| endpoint | text | NO |  |
| p256dh | text | NO |  |
| auth | text | NO |  |
| user_id | uuid | YES |  |
| created_at | timestamptz | YES | now() |
| capability_hash | text | YES |  |

```sql
push_subscriptions_endpoint_key: UNIQUE (endpoint)
push_subscriptions_pkey: PRIMARY KEY (id)
push_subscriptions_user_id_fkey: FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL
```

## public.scorers

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO | nextval('scorers_id_seq'::regclass) |
| competition_id | text | NO |  |
| club_id | text | NO |  |
| nick | text | NO |  |
| goals | int4 | NO | 0 |
| assists | int4 | NO | 0 |
| jogos | int4 | NO | 0 |
| game_id | text | YES |  |

```sql
scorers_club_id_fkey: FOREIGN KEY (club_id) REFERENCES clubs(id)
scorers_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
scorers_competition_id_nick_key: UNIQUE (competition_id, nick)
scorers_pkey: PRIMARY KEY (id)
```

## public.standings

Owner: postgres. RLS: True. FORCE RLS: True.

| Coluna | Tipo | Nullable | Default |
| --- | --- | --- | --- |
| id | int8 | NO | nextval('standings_id_seq'::regclass) |
| competition_id | text | NO |  |
| club_id | text | NO |  |
| j | int4 | NO | 0 |
| v | int4 | NO | 0 |
| e | int4 | NO | 0 |
| d | int4 | NO | 0 |
| gp | int4 | NO | 0 |
| gc | int4 | NO | 0 |
| sg | int4 | NO | 0 |
| p | int4 | NO | 0 |
| form | _text | NO | '{}'::text[] |

```sql
standings_club_id_fkey: FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
standings_competition_id_club_id_key: UNIQUE (competition_id, club_id)
standings_competition_id_fkey: FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE
standings_pkey: PRIMARY KEY (id)
```
