-- ============================================================================
-- CHONDRO ADVENTURE (2D Cartoon Endless Runner) — Supabase PostgreSQL Schema
-- ============================================================================
-- Mencakup 19 tabel inti, relasi FK, index, trigger updated_at,
-- helper role admin, Row Level Security (RLS), dan Storage bucket policies.

-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- HELPER FUNCTION: Updated At Trigger & Role Check
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin')),
  coins INTEGER NOT NULL DEFAULT 100,
  gems INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  best_score INTEGER NOT NULL DEFAULT 0,
  best_distance INTEGER NOT NULL DEFAULT 0,
  total_runs INTEGER NOT NULL DEFAULT 0,
  snap_best_score INTEGER NOT NULL DEFAULT 0,
  snap_total_kills INTEGER NOT NULL DEFAULT 0,
  snap_best_accuracy INTEGER NOT NULL DEFAULT 0,
  snap_total_runs INTEGER NOT NULL DEFAULT 0,
  selected_character_id UUID,
  is_banned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_best_score ON public.profiles(best_score DESC);

-- ============================================================================
-- 2. ADMIN USERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  admin_level TEXT NOT NULL DEFAULT 'moderator' CHECK (admin_level IN ('super_admin', 'editor', 'moderator')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    LEFT JOIN public.admin_users a ON a.user_id = p.id
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
      AND (a.id IS NULL OR a.is_active = TRUE)
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- 3. CHARACTERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  preview_image_path TEXT,
  preview_image_url TEXT,
  speed_bonus NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  jump_bonus NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  coin_multiplier NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  magnet_duration_bonus NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  skill_name TEXT NOT NULL DEFAULT 'Semangat Chondro',
  skill_description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  unlock_requirement TEXT NOT NULL DEFAULT 'free', -- 'free' | 'coins' | 'distance' | 'achievement'
  unlock_value INTEGER NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_characters_active ON public.characters(is_active, sort_order);

-- ============================================================================
-- 4. CHARACTER ANIMATIONS (4 Wajib: idle, run, jump, slide; 2 Opsional: hurt, death)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.character_animations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  animation_key TEXT NOT NULL CHECK (animation_key IN ('idle', 'run', 'jump', 'slide', 'hurt', 'death')),
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  image_width INTEGER NOT NULL CHECK (image_width > 0),
  image_height INTEGER NOT NULL CHECK (image_height > 0),
  frame_width INTEGER NOT NULL CHECK (frame_width > 0),
  frame_height INTEGER NOT NULL CHECK (frame_height > 0),
  total_frames INTEGER NOT NULL CHECK (total_frames >= 1),
  rows INTEGER NOT NULL CHECK (rows >= 1),
  columns INTEGER NOT NULL CHECK (columns >= 1),
  start_frame INTEGER NOT NULL DEFAULT 0 CHECK (start_frame >= 0),
  end_frame INTEGER NOT NULL DEFAULT 0 CHECK (end_frame >= 0),
  fps INTEGER NOT NULL DEFAULT 12 CHECK (fps BETWEEN 1 AND 60),
  loop BOOLEAN NOT NULL DEFAULT TRUE,
  scale NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  offset_x INTEGER NOT NULL DEFAULT 0,
  offset_y INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(character_id, animation_key)
);

CREATE INDEX IF NOT EXISTS idx_char_anim_character ON public.character_animations(character_id);

-- ============================================================================
-- 5. GAME ASSETS (Branding, Logo, Favicon, Audio, Support Images)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.game_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset_key TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('logo', 'favicon', 'branding', 'bgm', 'sfx', 'ui')),
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT,
  file_size INTEGER,
  volume NUMERIC(3,2) NOT NULL DEFAULT 0.80 CHECK (volume BETWEEN 0 AND 1),
  loop BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_assets_category ON public.game_assets(category, is_active);

-- ============================================================================
-- 6. STAGES & STAGE CONFIGURATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.stages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  theme TEXT NOT NULL CHECK (theme IN ('hutan', 'pedesaan', 'pegunungan', 'kota', 'fantasi')),
  description TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard', 'expert')),
  bgm_asset_id UUID REFERENCES public.game_assets(id) ON DELETE SET NULL,
  unlock_distance INTEGER NOT NULL DEFAULT 0,
  reward_coins INTEGER NOT NULL DEFAULT 50,
  reward_xp INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.stage_configurations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stage_id UUID UNIQUE NOT NULL REFERENCES public.stages(id) ON DELETE CASCADE,
  initial_speed INTEGER NOT NULL DEFAULT 360,
  max_speed INTEGER NOT NULL DEFAULT 780,
  speed_increment NUMERIC(5,2) NOT NULL DEFAULT 0.35,
  target_duration_seconds INTEGER NOT NULL DEFAULT 90,
  obstacle_spawn_interval_ms INTEGER NOT NULL DEFAULT 1450,
  coin_spawn_interval_ms INTEGER NOT NULL DEFAULT 900,
  powerup_spawn_chance NUMERIC(4,2) NOT NULL DEFAULT 0.14,
  sky_top_color TEXT NOT NULL DEFAULT '#38bdf8',
  sky_bottom_color TEXT NOT NULL DEFAULT '#bae6fd',
  ground_color TEXT NOT NULL DEFAULT '#4ade80',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 7. BACKGROUNDS (Parallax Layers per Stage)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.backgrounds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stage_id UUID REFERENCES public.stages(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  layer_order INTEGER NOT NULL DEFAULT 1, -- 1=far sky, 2=mid hills/trees, 3=near props
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  parallax_speed NUMERIC(4,2) NOT NULL DEFAULT 0.30,
  scale NUMERIC(4,2) NOT NULL DEFAULT 1.00,
  pos_y INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backgrounds_stage ON public.backgrounds(stage_id, layer_order);

-- ============================================================================
-- 8. OBSTACLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.obstacles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  obstacle_type TEXT NOT NULL CHECK (obstacle_type IN ('batu', 'kayu', 'lubang', 'kotak', 'musuh', 'terbang', 'rendah')),
  file_path TEXT,
  file_url TEXT,
  width INTEGER NOT NULL DEFAULT 64,
  height INTEGER NOT NULL DEFAULT 64,
  hitbox_width INTEGER NOT NULL DEFAULT 48,
  hitbox_height INTEGER NOT NULL DEFAULT 52,
  hitbox_offset_x INTEGER NOT NULL DEFAULT 0,
  hitbox_offset_y INTEGER NOT NULL DEFAULT 0,
  speed_multiplier NUMERIC(4,2) NOT NULL DEFAULT 1.00,
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard', 'expert')),
  spawn_probability NUMERIC(4,2) NOT NULL DEFAULT 0.25,
  spawn_y_offset INTEGER NOT NULL DEFAULT 0,
  requires_slide BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. ITEMS & POWER-UPS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_key TEXT UNIQUE NOT NULL CHECK (item_key IN ('coin', 'magnet', 'shield', 'double_coin', 'speed_boost')),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_path TEXT,
  file_url TEXT,
  effect_type TEXT NOT NULL,
  duration_seconds NUMERIC(5,2) NOT NULL DEFAULT 0,
  value INTEGER NOT NULL DEFAULT 1,
  spawn_probability NUMERIC(4,2) NOT NULL DEFAULT 0.20,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 10. PLAYER PROGRESS, CHARACTERS, INVENTORY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.player_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stage_id UUID NOT NULL REFERENCES public.stages(id) ON DELETE CASCADE,
  unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  best_score INTEGER NOT NULL DEFAULT 0,
  best_distance INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, stage_id)
);

CREATE TABLE IF NOT EXISTS public.player_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, character_id)
);

CREATE TABLE IF NOT EXISTS public.player_inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- ============================================================================
-- 11. GAME SESSIONS, GAME SCORES & LEADERBOARDS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  game_type TEXT NOT NULL DEFAULT 'chondro_adventure' CHECK (game_type IN ('chondro_adventure', 'chondro_snap')),
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  stage_id UUID REFERENCES public.stages(id) ON DELETE SET NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  distance INTEGER NOT NULL DEFAULT 0 CHECK (distance >= 0),
  coins_collected INTEGER NOT NULL DEFAULT 0 CHECK (coins_collected >= 0),
  zombies_killed INTEGER NOT NULL DEFAULT 0 CHECK (zombies_killed >= 0),
  accuracy INTEGER NOT NULL DEFAULT 0 CHECK (accuracy BETWEEN 0 AND 100),
  wave_reached INTEGER NOT NULL DEFAULT 1 CHECK (wave_reached >= 1),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  reward_coins INTEGER NOT NULL DEFAULT 0 CHECK (reward_coins >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user ON public.game_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_sessions_score ON public.game_sessions(score DESC);

CREATE TABLE IF NOT EXISTS public.game_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.game_sessions(id) ON DELETE SET NULL,
  game_type TEXT NOT NULL CHECK (game_type IN ('chondro_adventure', 'chondro_snap')),
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  stage_id UUID REFERENCES public.stages(id) ON DELETE SET NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  distance INTEGER NOT NULL DEFAULT 0 CHECK (distance >= 0),
  coins_collected INTEGER NOT NULL DEFAULT 0 CHECK (coins_collected >= 0),
  zombies_killed INTEGER NOT NULL DEFAULT 0 CHECK (zombies_killed >= 0),
  accuracy INTEGER NOT NULL DEFAULT 0 CHECK (accuracy BETWEEN 0 AND 100),
  wave_reached INTEGER NOT NULL DEFAULT 1 CHECK (wave_reached >= 1),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  achieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_scores_user_type ON public.game_scores(user_id, game_type, score DESC);

CREATE TABLE IF NOT EXISTS public.leaderboards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL DEFAULT 'chondro_adventure' CHECK (game_type IN ('chondro_adventure', 'chondro_snap')),
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  stage_id UUID REFERENCES public.stages(id) ON DELETE SET NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  distance INTEGER NOT NULL DEFAULT 0 CHECK (distance >= 0),
  coins_collected INTEGER NOT NULL DEFAULT 0 CHECK (coins_collected >= 0),
  zombies_killed INTEGER NOT NULL DEFAULT 0 CHECK (zombies_killed >= 0),
  accuracy INTEGER NOT NULL DEFAULT 0 CHECK (accuracy BETWEEN 0 AND 100),
  wave_reached INTEGER NOT NULL DEFAULT 1 CHECK (wave_reached >= 1),
  achieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, game_type)
);

CREATE INDEX IF NOT EXISTS idx_leaderboards_score ON public.leaderboards(game_type, score DESC, distance DESC, achieved_at ASC);

-- ============================================================================
-- 12. ACHIEVEMENTS, PLAYER ACHIEVEMENTS, MISSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'trophy',
  condition_type TEXT NOT NULL CHECK (condition_type IN ('distance', 'score', 'coins', 'runs', 'characters')),
  target_value INTEGER NOT NULL DEFAULT 1,
  reward_coins INTEGER NOT NULL DEFAULT 50,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.player_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS public.missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  mission_type TEXT NOT NULL CHECK (mission_type IN ('daily', 'career')),
  metric TEXT NOT NULL CHECK (metric IN ('distance', 'coins', 'score', 'jumps', 'slides', 'runs')),
  target_value INTEGER NOT NULL DEFAULT 100,
  reward_coins INTEGER NOT NULL DEFAULT 50,
  reward_xp INTEGER NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 13. GAME SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.game_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key TEXT UNIQUE NOT NULL DEFAULT 'global',
  initial_speed INTEGER NOT NULL DEFAULT 360,
  max_speed INTEGER NOT NULL DEFAULT 820,
  gravity INTEGER NOT NULL DEFAULT 1950,
  jump_force INTEGER NOT NULL DEFAULT 740,
  slide_duration_ms INTEGER NOT NULL DEFAULT 620,
  spawn_interval_ms INTEGER NOT NULL DEFAULT 1400,
  coin_value INTEGER NOT NULL DEFAULT 1,
  default_background_id UUID REFERENCES public.backgrounds(id) ON DELETE SET NULL,
  default_character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  master_volume NUMERIC(3,2) NOT NULL DEFAULT 0.80,
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard', 'expert')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.snap_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key TEXT UNIQUE NOT NULL DEFAULT 'global',
  weapon_damage INTEGER NOT NULL DEFAULT 35,
  fire_rate_ms INTEGER NOT NULL DEFAULT 180,
  max_ammo INTEGER NOT NULL DEFAULT 10,
  reload_time_ms INTEGER NOT NULL DEFAULT 1400,
  player_health INTEGER NOT NULL DEFAULT 100,
  zombie_health INTEGER NOT NULL DEFAULT 60,
  zombie_speed NUMERIC(4,2) NOT NULL DEFAULT 1.00,
  zombies_per_wave INTEGER NOT NULL DEFAULT 6,
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard', 'expert')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- SERVER-SIDE SCORE VALIDATION & LEADERBOARD SUBMISSION RPC
-- ============================================================================
CREATE OR REPLACE FUNCTION public.submit_game_score(
  p_game_type TEXT,
  p_score INTEGER,
  p_distance INTEGER DEFAULT 0,
  p_coins_collected INTEGER DEFAULT 0,
  p_zombies_killed INTEGER DEFAULT 0,
  p_accuracy INTEGER DEFAULT 0,
  p_wave_reached INTEGER DEFAULT 1,
  p_duration_seconds INTEGER DEFAULT 1,
  p_character_id UUID DEFAULT NULL,
  p_stage_id UUID DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_session_id UUID;
  v_reward_coins INTEGER;
  v_max_plausible_score INTEGER;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk menyimpan skor.';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_uid;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profil pemain tidak ditemukan.';
  END IF;
  IF v_profile.is_banned THEN
    RAISE EXCEPTION 'Akun Anda sedang diblokir.';
  END IF;

  IF p_game_type NOT IN ('chondro_adventure', 'chondro_snap') THEN
    RAISE EXCEPTION 'Jenis permainan tidak valid.';
  END IF;

  IF p_score < 0 OR p_distance < 0 OR p_coins_collected < 0 OR p_zombies_killed < 0 OR p_duration_seconds < 0 THEN
    RAISE EXCEPTION 'Nilai skor atau metrik tidak valid.';
  END IF;

  -- Anti-tamper plausibility cap based on duration
  v_max_plausible_score := GREATEST(500, (GREATEST(1, p_duration_seconds) * 450) + (p_coins_collected * 35) + (p_zombies_killed * 220));
  IF p_score > v_max_plausible_score THEN
    RAISE EXCEPTION 'Skor ditolak oleh validasi server.';
  END IF;

  IF p_game_type = 'chondro_adventure' THEN
    v_reward_coins := GREATEST(0, p_coins_collected);
  ELSE
    v_reward_coins := GREATEST(5, (p_zombies_killed * 3) + (p_wave_reached * 5));
  END IF;

  INSERT INTO public.game_sessions (
    user_id, game_type, character_id, stage_id, score, distance, coins_collected,
    zombies_killed, accuracy, wave_reached, duration_seconds, reward_coins
  ) VALUES (
    v_uid, p_game_type, p_character_id, p_stage_id, p_score, p_distance, p_coins_collected,
    p_zombies_killed, LEAST(100, GREATEST(0, p_accuracy)), GREATEST(1, p_wave_reached), p_duration_seconds, v_reward_coins
  ) RETURNING id INTO v_session_id;

  INSERT INTO public.game_scores (
    user_id, session_id, game_type, character_id, stage_id, score, distance, coins_collected,
    zombies_killed, accuracy, wave_reached, duration_seconds
  ) VALUES (
    v_uid, v_session_id, p_game_type, p_character_id, p_stage_id, p_score, p_distance, p_coins_collected,
    p_zombies_killed, LEAST(100, GREATEST(0, p_accuracy)), GREATEST(1, p_wave_reached), p_duration_seconds
  );

  -- Update profile without ever overwriting a higher record with a lower score
  IF p_game_type = 'chondro_adventure' THEN
    UPDATE public.profiles SET
      coins = coins + v_reward_coins,
      xp = xp + GREATEST(10, p_distance / 10),
      level = 1 + ((xp + GREATEST(10, p_distance / 10)) / 250),
      best_score = GREATEST(best_score, p_score),
      best_distance = GREATEST(best_distance, p_distance),
      total_runs = total_runs + 1
    WHERE id = v_uid;
  ELSE
    UPDATE public.profiles SET
      coins = coins + v_reward_coins,
      xp = xp + GREATEST(10, p_zombies_killed * 4),
      level = 1 + ((xp + GREATEST(10, p_zombies_killed * 4)) / 250),
      snap_best_score = GREATEST(snap_best_score, p_score),
      snap_total_kills = snap_total_kills + p_zombies_killed,
      snap_best_accuracy = GREATEST(snap_best_accuracy, LEAST(100, GREATEST(0, p_accuracy))),
      snap_total_runs = snap_total_runs + 1
    WHERE id = v_uid;
  END IF;

  -- Upsert leaderboard keeping only the best score per (user_id, game_type)
  INSERT INTO public.leaderboards (
    user_id, game_type, character_id, stage_id, score, distance, coins_collected,
    zombies_killed, accuracy, wave_reached, achieved_at
  ) VALUES (
    v_uid, p_game_type, p_character_id, p_stage_id, p_score, p_distance, p_coins_collected,
    p_zombies_killed, LEAST(100, GREATEST(0, p_accuracy)), GREATEST(1, p_wave_reached), NOW()
  )
  ON CONFLICT (user_id, game_type) DO UPDATE SET
    character_id = CASE WHEN EXCLUDED.score > public.leaderboards.score THEN EXCLUDED.character_id ELSE public.leaderboards.character_id END,
    stage_id = CASE WHEN EXCLUDED.score > public.leaderboards.score THEN EXCLUDED.stage_id ELSE public.leaderboards.stage_id END,
    score = GREATEST(public.leaderboards.score, EXCLUDED.score),
    distance = CASE WHEN EXCLUDED.score >= public.leaderboards.score THEN GREATEST(public.leaderboards.distance, EXCLUDED.distance) ELSE public.leaderboards.distance END,
    coins_collected = CASE WHEN EXCLUDED.score >= public.leaderboards.score THEN EXCLUDED.coins_collected ELSE public.leaderboards.coins_collected END,
    zombies_killed = CASE WHEN EXCLUDED.score >= public.leaderboards.score THEN GREATEST(public.leaderboards.zombies_killed, EXCLUDED.zombies_killed) ELSE public.leaderboards.zombies_killed END,
    accuracy = CASE WHEN EXCLUDED.score >= public.leaderboards.score THEN GREATEST(public.leaderboards.accuracy, EXCLUDED.accuracy) ELSE public.leaderboards.accuracy END,
    wave_reached = CASE WHEN EXCLUDED.score >= public.leaderboards.score THEN GREATEST(public.leaderboards.wave_reached, EXCLUDED.wave_reached) ELSE public.leaderboards.wave_reached END,
    achieved_at = CASE WHEN EXCLUDED.score > public.leaderboards.score THEN NOW() ELSE public.leaderboards.achieved_at END;

  RETURN jsonb_build_object(
    'session_id', v_session_id,
    'reward_coins', v_reward_coins
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- TRIGGERS: Updated At
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'profiles', 'admin_users', 'characters', 'character_animations',
      'game_assets', 'stages', 'stage_configurations', 'backgrounds',
      'obstacles', 'items', 'player_progress', 'player_inventory',
      'achievements', 'missions', 'game_settings'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- ============================================================================
-- AUTH TRIGGER: Otomatis buat profile saat user baru mendaftar di Supabase Auth
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(COALESCE(NEW.email, 'player'), '@', 1) || '_' || substr(NEW.id::text, 1, 4)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'username', 'Pemain Chondro'),
    'player'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.character_animations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stage_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backgrounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.obstacles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.snap_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: publik bisa lihat info leaderboard dasar, pemilik bisa update miliknya (kecuali role), admin penuh
CREATE POLICY "Profiles readable by all" ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins full profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- Admin users: hanya admin
CREATE POLICY "Admins manage admin_users" ON public.admin_users FOR ALL USING (public.is_admin());

-- Content tables (characters, animations, assets, stages, backgrounds, obstacles, items, achievements, missions, settings):
-- Publik/pemain hanya SELECT, admin full CRUD
CREATE POLICY "Public read characters" ON public.characters FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage characters" ON public.characters FOR ALL USING (public.is_admin());

CREATE POLICY "Public read animations" ON public.character_animations FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage animations" ON public.character_animations FOR ALL USING (public.is_admin());

CREATE POLICY "Public read game_assets" ON public.game_assets FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage game_assets" ON public.game_assets FOR ALL USING (public.is_admin());

CREATE POLICY "Public read stages" ON public.stages FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage stages" ON public.stages FOR ALL USING (public.is_admin());

CREATE POLICY "Public read stage_configs" ON public.stage_configurations FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage stage_configs" ON public.stage_configurations FOR ALL USING (public.is_admin());

CREATE POLICY "Public read backgrounds" ON public.backgrounds FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage backgrounds" ON public.backgrounds FOR ALL USING (public.is_admin());

CREATE POLICY "Public read obstacles" ON public.obstacles FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage obstacles" ON public.obstacles FOR ALL USING (public.is_admin());

CREATE POLICY "Public read items" ON public.items FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage items" ON public.items FOR ALL USING (public.is_admin());

CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage achievements" ON public.achievements FOR ALL USING (public.is_admin());

CREATE POLICY "Public read missions" ON public.missions FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage missions" ON public.missions FOR ALL USING (public.is_admin());

CREATE POLICY "Public read game_settings" ON public.game_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage game_settings" ON public.game_settings FOR ALL USING (public.is_admin());

CREATE POLICY "Public read snap_settings" ON public.snap_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage snap_settings" ON public.snap_settings FOR ALL USING (public.is_admin());

-- Player-owned tables
CREATE POLICY "Own player_progress" ON public.player_progress FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Own player_characters" ON public.player_characters FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Own player_inventory" ON public.player_inventory FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Own player_achievements" ON public.player_achievements FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Read own or admin game_sessions" ON public.game_sessions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Read own or admin game_scores" ON public.game_scores FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Leaderboards: public SELECT only; writes happen strictly through server-side RPC submit_game_score or Admin
CREATE POLICY "Read leaderboards" ON public.leaderboards FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage leaderboards" ON public.leaderboards FOR ALL USING (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'chondro-assets',
  'chondro-assets',
  TRUE,
  10485760, -- 10 MB max per asset
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/x-icon', 'audio/mpeg', 'audio/wav', 'audio/ogg']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read chondro-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'chondro-assets');

CREATE POLICY "Admins upload chondro-assets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'chondro-assets' AND public.is_admin());

CREATE POLICY "Admins update chondro-assets" ON storage.objects
  FOR UPDATE USING (bucket_id = 'chondro-assets' AND public.is_admin());

CREATE POLICY "Admins delete chondro-assets" ON storage.objects
  FOR DELETE USING (bucket_id = 'chondro-assets' AND public.is_admin());

-- Seed default global settings
INSERT INTO public.game_settings (setting_key) VALUES ('global') ON CONFLICT (setting_key) DO NOTHING;
INSERT INTO public.snap_settings (setting_key) VALUES ('global') ON CONFLICT (setting_key) DO NOTHING;
