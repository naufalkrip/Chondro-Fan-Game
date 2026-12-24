import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_ADMIN_ACCOUNTS,
  DEFAULT_ASSETS,
  DEFAULT_BACKGROUNDS,
  DEFAULT_CHARACTERS,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_ITEMS,
  DEFAULT_LEADERBOARD,
  DEFAULT_MISSIONS,
  DEFAULT_OBSTACLES,
  DEFAULT_PLAYER_PROFILE,
  DEFAULT_SNAP_LEADERBOARD,
  DEFAULT_SNAP_SETTINGS,
  DEFAULT_STAGES,
} from '../data/runnerDefaults';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';
import type {
  AdminAccountRecord,
  AnimationKey,
  BackgroundLayer,
  GameAssetConfig,
  GameItemConfig,
  GameRunSummary,
  GameScoreRecord,
  LeaderboardEntry,
  ObstacleEntityConfig,
  PlayerProfile,
  RunnerAchievement,
  RunnerCharacter,
  RunnerGameSettings,
  RunnerMission,
  SnapGameSettings,
  SnapLeaderboardEntry,
  SnapRunSummary,
  StageConfig,
} from '../types/runner';
import { validateCharacterCompleteness } from './spriteValidation';
import { resolveAssetUrl } from './storageUploadService';

const KEYS = {
  CHARACTERS: 'ca_runner_characters_v2',
  STAGES: 'ca_runner_stages_v2',
  BACKGROUNDS: 'ca_runner_backgrounds_v2',
  OBSTACLES: 'ca_runner_obstacles_v2',
  ITEMS: 'ca_runner_items_v2',
  ASSETS: 'ca_runner_assets_v2',
  ACHIEVEMENTS: 'ca_runner_achievements_v2',
  MISSIONS: 'ca_runner_missions_v2',
  SETTINGS: 'ca_runner_settings_v2',
  SNAP_SETTINGS: 'ca_snap_settings_v1',
  PLAYERS: 'ca_runner_players_v2',
  ACTIVE_PLAYER_ID: 'ca_runner_active_player_id_v2',
  PLAYER_SESSION: 'ca_runner_player_session_v1',
  GAME_SCORES: 'ca_runner_game_scores_v1',
  LEADERBOARD: 'ca_runner_leaderboard_v2',
  SNAP_LEADERBOARD: 'ca_snap_leaderboard_v1',
  ADMIN_ACCOUNTS: 'ca_runner_admin_accounts_v2',
  ADMIN_SESSION: 'ca_runner_admin_session_v2',
  CREDENTIALS: 'ca_runner_local_creds_v2',
} as const;

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((fn) => fn());
}

export function subscribeRunnerStore(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
  emitChange();
}

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(`${text}::chondro_adventure_2026`);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

let initialized = false;

export function initRunnerStore(): void {
  if (initialized) return;
  initialized = true;

  if (!localStorage.getItem(KEYS.CHARACTERS)) writeJson(KEYS.CHARACTERS, DEFAULT_CHARACTERS);
  if (!localStorage.getItem(KEYS.STAGES)) writeJson(KEYS.STAGES, DEFAULT_STAGES);
  if (!localStorage.getItem(KEYS.BACKGROUNDS)) writeJson(KEYS.BACKGROUNDS, DEFAULT_BACKGROUNDS);
  if (!localStorage.getItem(KEYS.OBSTACLES)) writeJson(KEYS.OBSTACLES, DEFAULT_OBSTACLES);
  if (!localStorage.getItem(KEYS.ITEMS)) writeJson(KEYS.ITEMS, DEFAULT_ITEMS);
  if (!localStorage.getItem(KEYS.ASSETS)) writeJson(KEYS.ASSETS, DEFAULT_ASSETS);
  if (!localStorage.getItem(KEYS.ACHIEVEMENTS)) writeJson(KEYS.ACHIEVEMENTS, DEFAULT_ACHIEVEMENTS);
  if (!localStorage.getItem(KEYS.MISSIONS)) writeJson(KEYS.MISSIONS, DEFAULT_MISSIONS);
  if (!localStorage.getItem(KEYS.SETTINGS)) writeJson(KEYS.SETTINGS, DEFAULT_GAME_SETTINGS);
  if (!localStorage.getItem(KEYS.SNAP_SETTINGS)) {
    writeJson(KEYS.SNAP_SETTINGS, DEFAULT_SNAP_SETTINGS);
  }
  if (!localStorage.getItem(KEYS.PLAYERS)) writeJson(KEYS.PLAYERS, [DEFAULT_PLAYER_PROFILE]);
  if (!localStorage.getItem(KEYS.ACTIVE_PLAYER_ID)) {
    localStorage.setItem(KEYS.ACTIVE_PLAYER_ID, DEFAULT_PLAYER_PROFILE.id);
  }
  if (!localStorage.getItem(KEYS.GAME_SCORES)) writeJson(KEYS.GAME_SCORES, []);
  if (!localStorage.getItem(KEYS.LEADERBOARD)) writeJson(KEYS.LEADERBOARD, DEFAULT_LEADERBOARD);
  if (!localStorage.getItem(KEYS.SNAP_LEADERBOARD)) {
    writeJson(KEYS.SNAP_LEADERBOARD, DEFAULT_SNAP_LEADERBOARD);
  }
  if (!localStorage.getItem(KEYS.ADMIN_ACCOUNTS)) {
    writeJson(KEYS.ADMIN_ACCOUNTS, DEFAULT_ADMIN_ACCOUNTS);
  }

  // Hydrate any local IndexedDB blob URLs asynchronously
  void hydrateLocalAssetUrls();
  // Sync from Supabase if configured
  if (isSupabaseConfigured) {
    void syncFromSupabase();
  }
}

export async function hydrateLocalAssetUrls(): Promise<void> {
  const chars = readJson<RunnerCharacter[]>(KEYS.CHARACTERS, DEFAULT_CHARACTERS);
  let changed = false;

  for (const ch of chars) {
    if (ch.previewImagePath?.startsWith('local-blob://')) {
      const url = await resolveAssetUrl(ch.previewImagePath, ch.previewImageUrl);
      if (url && url !== ch.previewImageUrl) {
        ch.previewImageUrl = url;
        changed = true;
      }
    }
    for (const anim of Object.values(ch.animations)) {
      if (anim && anim.filePath.startsWith('local-blob://')) {
        const url = await resolveAssetUrl(anim.filePath, anim.fileUrl);
        if (url && url !== anim.fileUrl) {
          anim.fileUrl = url;
          changed = true;
        }
      }
    }
  }
  if (changed) writeJson(KEYS.CHARACTERS, chars);

  const bgs = readJson<BackgroundLayer[]>(KEYS.BACKGROUNDS, DEFAULT_BACKGROUNDS);
  let bgChanged = false;
  for (const bg of bgs) {
    if (bg.filePath.startsWith('local-blob://')) {
      const url = await resolveAssetUrl(bg.filePath, bg.fileUrl);
      if (url && url !== bg.fileUrl) {
        bg.fileUrl = url;
        bgChanged = true;
      }
    }
  }
  if (bgChanged) writeJson(KEYS.BACKGROUNDS, bgs);

  const assets = readJson<GameAssetConfig[]>(KEYS.ASSETS, DEFAULT_ASSETS);
  let assetChanged = false;
  for (const a of assets) {
    if (a.filePath.startsWith('local-blob://')) {
      const url = await resolveAssetUrl(a.filePath, a.fileUrl);
      if (url && url !== a.fileUrl) {
        a.fileUrl = url;
        assetChanged = true;
      }
    }
  }
  if (assetChanged) writeJson(KEYS.ASSETS, assets);
}

export async function syncFromSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    const [charsRes, animsRes, stagesRes, bgsRes, obsRes, itemsRes, assetsRes, achRes, misRes, setRes, lbRes] =
      await Promise.all([
        supabase.from('characters').select('*').order('sort_order'),
        supabase.from('character_animations').select('*'),
        supabase.from('stages').select('*, stage_configurations(*)').order('sort_order'),
        supabase.from('backgrounds').select('*').order('layer_order'),
        supabase.from('obstacles').select('*'),
        supabase.from('items').select('*'),
        supabase.from('game_assets').select('*'),
        supabase.from('achievements').select('*'),
        supabase.from('missions').select('*'),
        supabase.from('game_settings').select('*').eq('setting_key', 'global').maybeSingle(),
        supabase.from('leaderboards').select('*, profiles(username, display_name, avatar_url)').order('score', { ascending: false }).limit(50),
      ]);

    if (charsRes.data && charsRes.data.length > 0 && animsRes.data) {
      const mapped: RunnerCharacter[] = charsRes.data.map((row) => {
        const animRows = animsRes.data.filter((a) => a.character_id === row.id);
        const animations: RunnerCharacter['animations'] = {};
        for (const a of animRows) {
          animations[a.animation_key as AnimationKey] = {
            id: a.id,
            characterId: a.character_id,
            animationKey: a.animation_key,
            isRequired: a.is_required,
            filePath: a.file_path,
            fileUrl: a.file_url,
            imageWidth: a.image_width,
            imageHeight: a.image_height,
            frameWidth: a.frame_width,
            frameHeight: a.frame_height,
            totalFrames: a.total_frames,
            rows: a.rows,
            columns: a.columns,
            startFrame: a.start_frame,
            endFrame: a.end_frame,
            fps: a.fps,
            loop: a.loop,
            scale: Number(a.scale),
            offsetX: a.offset_x,
            offsetY: a.offset_y,
          };
        }
        return {
          id: row.id,
          slug: row.slug,
          name: row.name,
          description: row.description,
          previewImagePath: row.preview_image_path,
          previewImageUrl: row.preview_image_url || '',
          speedBonus: Number(row.speed_bonus),
          jumpBonus: Number(row.jump_bonus),
          coinMultiplier: Number(row.coin_multiplier),
          magnetDurationBonus: Number(row.magnet_duration_bonus),
          skillName: row.skill_name,
          skillDescription: row.skill_description,
          price: row.price,
          unlockRequirement: row.unlock_requirement,
          unlockValue: row.unlock_value,
          isDefault: row.is_default,
          isActive: row.is_active,
          sortOrder: row.sort_order,
          animations,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      });
      writeJson(KEYS.CHARACTERS, mapped);
    }

    if (stagesRes.data && stagesRes.data.length > 0) {
      const mappedStages: StageConfig[] = stagesRes.data.map((s) => {
        const cfg = Array.isArray(s.stage_configurations)
          ? s.stage_configurations[0]
          : s.stage_configurations;
        return {
          id: s.id,
          slug: s.slug,
          name: s.name,
          theme: s.theme,
          description: s.description,
          difficulty: s.difficulty,
          bgmAssetId: s.bgm_asset_id,
          unlockDistance: s.unlock_distance,
          rewardCoins: s.reward_coins,
          rewardXp: s.reward_xp,
          isActive: s.is_active,
          sortOrder: s.sort_order,
          initialSpeed: cfg?.initial_speed ?? 360,
          maxSpeed: cfg?.max_speed ?? 800,
          speedIncrement: Number(cfg?.speed_increment ?? 0.35),
          targetDurationSeconds: cfg?.target_duration_seconds ?? 90,
          obstacleSpawnIntervalMs: cfg?.obstacle_spawn_interval_ms ?? 1400,
          coinSpawnIntervalMs: cfg?.coin_spawn_interval_ms ?? 850,
          powerupSpawnChance: Number(cfg?.powerup_spawn_chance ?? 0.15),
          skyTopColor: cfg?.sky_top_color ?? '#38bdf8',
          skyBottomColor: cfg?.sky_bottom_color ?? '#bae6fd',
          groundColor: cfg?.ground_color ?? '#22c55e',
        };
      });
      writeJson(KEYS.STAGES, mappedStages);
    }

    if (bgsRes.data && bgsRes.data.length > 0) {
      writeJson(
        KEYS.BACKGROUNDS,
        bgsRes.data.map((b) => ({
          id: b.id,
          stageId: b.stage_id,
          name: b.name,
          layerOrder: b.layer_order,
          filePath: b.file_path,
          fileUrl: b.file_url,
          parallaxSpeed: Number(b.parallax_speed),
          scale: Number(b.scale),
          posY: b.pos_y,
          isActive: b.is_active,
        }))
      );
    }

    if (obsRes.data && obsRes.data.length > 0) {
      writeJson(
        KEYS.OBSTACLES,
        obsRes.data.map((o) => ({
          id: o.id,
          name: o.name,
          obstacleType: o.obstacle_type,
          filePath: o.file_path,
          fileUrl: o.file_url,
          width: o.width,
          height: o.height,
          hitboxWidth: o.hitbox_width,
          hitboxHeight: o.hitbox_height,
          hitboxOffsetX: o.hitbox_offset_x,
          hitboxOffsetY: o.hitbox_offset_y,
          speedMultiplier: Number(o.speed_multiplier),
          difficulty: o.difficulty,
          spawnProbability: Number(o.spawn_probability),
          spawnYOffset: o.spawn_y_offset,
          requiresSlide: o.requires_slide,
          isActive: o.is_active,
        }))
      );
    }

    if (itemsRes.data && itemsRes.data.length > 0) {
      writeJson(
        KEYS.ITEMS,
        itemsRes.data.map((i) => ({
          id: i.id,
          itemKey: i.item_key,
          name: i.name,
          description: i.description,
          filePath: i.file_path,
          fileUrl: i.file_url,
          effectType: i.effect_type,
          durationSeconds: Number(i.duration_seconds),
          value: i.value,
          spawnProbability: Number(i.spawn_probability),
          isActive: i.is_active,
        }))
      );
    }

    if (assetsRes.data && assetsRes.data.length > 0) {
      writeJson(
        KEYS.ASSETS,
        assetsRes.data.map((a) => ({
          id: a.id,
          assetKey: a.asset_key,
          category: a.category,
          name: a.name,
          filePath: a.file_path,
          fileUrl: a.file_url,
          mimeType: a.mime_type,
          fileSize: a.file_size,
          volume: Number(a.volume),
          loop: a.loop,
          isActive: a.is_active,
          metadata: a.metadata,
        }))
      );
    }

    if (achRes.data && achRes.data.length > 0) {
      writeJson(
        KEYS.ACHIEVEMENTS,
        achRes.data.map((a) => ({
          id: a.id,
          code: a.code,
          title: a.title,
          description: a.description,
          iconName: a.icon_name,
          conditionType: a.condition_type,
          targetValue: a.target_value,
          rewardCoins: a.reward_coins,
          isActive: a.is_active,
        }))
      );
    }

    if (misRes.data && misRes.data.length > 0) {
      writeJson(
        KEYS.MISSIONS,
        misRes.data.map((m) => ({
          id: m.id,
          title: m.title,
          description: m.description,
          missionType: m.mission_type,
          metric: m.metric,
          targetValue: m.target_value,
          rewardCoins: m.reward_coins,
          rewardXp: m.reward_xp,
          isActive: m.is_active,
        }))
      );
    }

    if (setRes.data) {
      const s = setRes.data;
      const curr = getGameSettings();
      writeJson(KEYS.SETTINGS, {
        ...curr,
        id: s.id,
        initialSpeed: s.initial_speed,
        maxSpeed: s.max_speed,
        gravity: s.gravity,
        jumpForce: s.jump_force,
        slideDurationMs: s.slide_duration_ms,
        spawnIntervalMs: s.spawn_interval_ms,
        coinValue: s.coin_value,
        defaultBackgroundId: s.default_background_id,
        defaultCharacterId: s.default_character_id,
        masterVolume: Number(s.master_volume),
        difficulty: s.difficulty,
      });
    }

    if (lbRes.data && lbRes.data.length > 0) {
      const mappedLb: LeaderboardEntry[] = lbRes.data.map((row) => {
        const p = row.profiles as unknown as { username?: string; display_name?: string; avatar_url?: string } | null;
        return {
          id: row.id,
          userId: row.user_id,
          username: p?.username || 'runner',
          displayName: p?.display_name || 'Pemain Chondro',
          avatarUrl: p?.avatar_url || DEFAULT_CHARACTERS[0].previewImageUrl,
          characterId: row.character_id || '',
          characterName: 'Chondro Runner',
          stageId: row.stage_id || '',
          stageName: 'Stage',
          score: row.score,
          distance: row.distance,
          coinsCollected: row.coins_collected,
          achievedAt: row.achieved_at,
        };
      });
      writeJson(KEYS.LEADERBOARD, mappedLb);
    }
  } catch (err) {
    console.warn('[Supabase Sync] Menggunakan data lokal:', err);
  }
}

// ─── Getters ───────────────────────────────────────────────────────────────────
export function getCharacters(): RunnerCharacter[] {
  initRunnerStore();
  return readJson<RunnerCharacter[]>(KEYS.CHARACTERS, DEFAULT_CHARACTERS);
}

export function getActiveCharacters(): RunnerCharacter[] {
  return getCharacters().filter((c) => c.isActive);
}

export function getCharacterById(id: string): RunnerCharacter | undefined {
  return getCharacters().find((c) => c.id === id);
}

export function getStages(): StageConfig[] {
  initRunnerStore();
  return readJson<StageConfig[]>(KEYS.STAGES, DEFAULT_STAGES);
}

export function getBackgrounds(): BackgroundLayer[] {
  initRunnerStore();
  return readJson<BackgroundLayer[]>(KEYS.BACKGROUNDS, DEFAULT_BACKGROUNDS);
}

export function getObstacles(): ObstacleEntityConfig[] {
  initRunnerStore();
  return readJson<ObstacleEntityConfig[]>(KEYS.OBSTACLES, DEFAULT_OBSTACLES);
}

export function getItems(): GameItemConfig[] {
  initRunnerStore();
  return readJson<GameItemConfig[]>(KEYS.ITEMS, DEFAULT_ITEMS);
}

export function getGameAssets(): GameAssetConfig[] {
  initRunnerStore();
  return readJson<GameAssetConfig[]>(KEYS.ASSETS, DEFAULT_ASSETS);
}

export function getBrandingLogoUrl(): string {
  const logo = getGameAssets().find((a) => a.assetKey === 'main_logo' && a.isActive);
  return logo?.fileUrl || '';
}

export function getFaviconUrl(): string {
  const fav = getGameAssets().find((a) => a.assetKey === 'favicon' && a.isActive);
  return fav?.fileUrl || '';
}

export function getAchievements(): RunnerAchievement[] {
  initRunnerStore();
  return readJson<RunnerAchievement[]>(KEYS.ACHIEVEMENTS, DEFAULT_ACHIEVEMENTS);
}

export function getMissions(): RunnerMission[] {
  initRunnerStore();
  return readJson<RunnerMission[]>(KEYS.MISSIONS, DEFAULT_MISSIONS);
}

export function getGameSettings(): RunnerGameSettings {
  initRunnerStore();
  return readJson<RunnerGameSettings>(KEYS.SETTINGS, DEFAULT_GAME_SETTINGS);
}

export function getPlayers(): PlayerProfile[] {
  initRunnerStore();
  return readJson<PlayerProfile[]>(KEYS.PLAYERS, [DEFAULT_PLAYER_PROFILE]);
}

export function getCurrentPlayer(): PlayerProfile {
  initRunnerStore();
  const players = getPlayers();
  const activeId = localStorage.getItem(KEYS.ACTIVE_PLAYER_ID);
  return players.find((p) => p.id === activeId) || players[0] || DEFAULT_PLAYER_PROFILE;
}

export function getLeaderboard(): LeaderboardEntry[] {
  initRunnerStore();
  return readJson<LeaderboardEntry[]>(KEYS.LEADERBOARD, DEFAULT_LEADERBOARD).sort(
    (a, b) => b.score - a.score
  );
}

export function getAdminAccounts(): AdminAccountRecord[] {
  initRunnerStore();
  return readJson<AdminAccountRecord[]>(KEYS.ADMIN_ACCOUNTS, DEFAULT_ADMIN_ACCOUNTS);
}

// ─── Mutations / CRUD (Persisted Local + Synced to Supabase when Configured) ───
export async function saveCharacter(character: RunnerCharacter): Promise<void> {
  // Validasi wajib 4 sprite sheet apabila karakter akan diaktifkan
  const validation = validateCharacterCompleteness(character.animations);
  if (character.isActive && !validation.valid) {
    throw new Error(
      `Karakter tidak dapat diaktifkan sebelum 4 sprite sheet wajib lengkap & valid:\n${validation.errors.join('\n')}`
    );
  }
  // Even draft save requires at least 4 valid sprites per specification
  if (!validation.valid) {
    throw new Error(validation.errors.join('\n'));
  }

  const list = getCharacters();
  const updated: RunnerCharacter = {
    ...character,
    updatedAt: new Date().toISOString(),
  };

  if (updated.isDefault) {
    list.forEach((c) => {
      if (c.id !== updated.id) c.isDefault = false;
    });
  }

  const idx = list.findIndex((c) => c.id === updated.id);
  if (idx >= 0) {
    list[idx] = updated;
  } else {
    list.push(updated);
  }
  writeJson(KEYS.CHARACTERS, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('characters').upsert({
      id: updated.id,
      slug: updated.slug,
      name: updated.name,
      description: updated.description,
      preview_image_path: updated.previewImagePath,
      preview_image_url: updated.previewImageUrl,
      speed_bonus: updated.speedBonus,
      jump_bonus: updated.jumpBonus,
      coin_multiplier: updated.coinMultiplier,
      magnet_duration_bonus: updated.magnetDurationBonus,
      skill_name: updated.skillName,
      skill_description: updated.skillDescription,
      price: updated.price,
      unlock_requirement: updated.unlockRequirement,
      unlock_value: updated.unlockValue,
      is_default: updated.isDefault,
      is_active: updated.isActive,
      sort_order: updated.sortOrder,
    });

    const animEntries = Object.values(updated.animations).filter(Boolean);
    if (animEntries.length > 0) {
      await supabase.from('character_animations').upsert(
        animEntries.map((a) => ({
          character_id: updated.id,
          animation_key: a!.animationKey,
          is_required: a!.isRequired,
          file_path: a!.filePath,
          file_url: a!.fileUrl,
          image_width: a!.imageWidth,
          image_height: a!.imageHeight,
          frame_width: a!.frameWidth,
          frame_height: a!.frameHeight,
          total_frames: a!.totalFrames,
          rows: a!.rows,
          columns: a!.columns,
          start_frame: a!.startFrame,
          end_frame: a!.endFrame,
          fps: a!.fps,
          loop: a!.loop,
          scale: a!.scale,
          offset_x: a!.offsetX,
          offset_y: a!.offsetY,
        })),
        { onConflict: 'character_id,animation_key' }
      );
    }
  }
}

export async function deleteCharacter(id: string): Promise<void> {
  const list = getCharacters();
  const target = list.find((c) => c.id === id);
  if (target?.isDefault) {
    throw new Error('Karakter default utama tidak dapat dihapus.');
  }
  const filtered = list.filter((c) => c.id !== id);
  writeJson(KEYS.CHARACTERS, filtered);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('characters').delete().eq('id', id);
  }
}

export async function saveStage(stage: StageConfig): Promise<void> {
  const list = getStages();
  const idx = list.findIndex((s) => s.id === stage.id);
  if (idx >= 0) list[idx] = stage;
  else list.push(stage);
  writeJson(KEYS.STAGES, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('stages').upsert({
      id: stage.id,
      slug: stage.slug,
      name: stage.name,
      theme: stage.theme,
      description: stage.description,
      difficulty: stage.difficulty,
      bgm_asset_id: stage.bgmAssetId || null,
      unlock_distance: stage.unlockDistance,
      reward_coins: stage.rewardCoins,
      reward_xp: stage.rewardXp,
      is_active: stage.isActive,
      sort_order: stage.sortOrder,
    });
    await supabase.from('stage_configurations').upsert(
      {
        stage_id: stage.id,
        initial_speed: stage.initialSpeed,
        max_speed: stage.maxSpeed,
        speed_increment: stage.speedIncrement,
        target_duration_seconds: stage.targetDurationSeconds,
        obstacle_spawn_interval_ms: stage.obstacleSpawnIntervalMs,
        coin_spawn_interval_ms: stage.coinSpawnIntervalMs,
        powerup_spawn_chance: stage.powerupSpawnChance,
        sky_top_color: stage.skyTopColor,
        sky_bottom_color: stage.skyBottomColor,
        ground_color: stage.groundColor,
      },
      { onConflict: 'stage_id' }
    );
  }
}

export async function deleteStage(id: string): Promise<void> {
  writeJson(
    KEYS.STAGES,
    getStages().filter((s) => s.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('stages').delete().eq('id', id);
}

export async function saveBackground(bg: BackgroundLayer): Promise<void> {
  const list = getBackgrounds();
  const idx = list.findIndex((b) => b.id === bg.id);
  if (idx >= 0) list[idx] = bg;
  else list.push(bg);
  writeJson(KEYS.BACKGROUNDS, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('backgrounds').upsert({
      id: bg.id,
      stage_id: bg.stageId || null,
      name: bg.name,
      layer_order: bg.layerOrder,
      file_path: bg.filePath,
      file_url: bg.fileUrl,
      parallax_speed: bg.parallaxSpeed,
      scale: bg.scale,
      pos_y: bg.posY,
      is_active: bg.isActive,
    });
  }
}

export async function deleteBackground(id: string): Promise<void> {
  writeJson(
    KEYS.BACKGROUNDS,
    getBackgrounds().filter((b) => b.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('backgrounds').delete().eq('id', id);
}

export async function saveObstacle(obs: ObstacleEntityConfig): Promise<void> {
  const list = getObstacles();
  const idx = list.findIndex((o) => o.id === obs.id);
  if (idx >= 0) list[idx] = obs;
  else list.push(obs);
  writeJson(KEYS.OBSTACLES, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('obstacles').upsert({
      id: obs.id,
      name: obs.name,
      obstacle_type: obs.obstacleType,
      file_path: obs.filePath || null,
      file_url: obs.fileUrl || null,
      width: obs.width,
      height: obs.height,
      hitbox_width: obs.hitboxWidth,
      hitbox_height: obs.hitboxHeight,
      hitbox_offset_x: obs.hitboxOffsetX,
      hitbox_offset_y: obs.hitboxOffsetY,
      speed_multiplier: obs.speedMultiplier,
      difficulty: obs.difficulty,
      spawn_probability: obs.spawnProbability,
      spawn_y_offset: obs.spawnYOffset,
      requires_slide: obs.requiresSlide,
      is_active: obs.isActive,
    });
  }
}

export async function deleteObstacle(id: string): Promise<void> {
  writeJson(
    KEYS.OBSTACLES,
    getObstacles().filter((o) => o.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('obstacles').delete().eq('id', id);
}

export async function saveItem(item: GameItemConfig): Promise<void> {
  const list = getItems();
  const idx = list.findIndex((i) => i.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
  writeJson(KEYS.ITEMS, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('items').upsert({
      id: item.id,
      item_key: item.itemKey,
      name: item.name,
      description: item.description,
      file_path: item.filePath || null,
      file_url: item.fileUrl || null,
      effect_type: item.effectType,
      duration_seconds: item.durationSeconds,
      value: item.value,
      spawn_probability: item.spawnProbability,
      is_active: item.isActive,
    });
  }
}

export async function saveGameAsset(asset: GameAssetConfig): Promise<void> {
  const list = getGameAssets();
  const idx = list.findIndex((a) => a.id === asset.id || a.assetKey === asset.assetKey);
  if (idx >= 0) list[idx] = asset;
  else list.push(asset);
  writeJson(KEYS.ASSETS, list);

  // Sync favicon immediately if updated
  if (asset.assetKey === 'favicon' && asset.fileUrl) {
    const link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
    if (link) link.href = asset.fileUrl;
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('game_assets').upsert(
      {
        id: asset.id,
        asset_key: asset.assetKey,
        category: asset.category,
        name: asset.name,
        file_path: asset.filePath,
        file_url: asset.fileUrl,
        mime_type: asset.mimeType || null,
        file_size: asset.fileSize || null,
        volume: asset.volume,
        loop: asset.loop,
        is_active: asset.isActive,
        metadata: asset.metadata || {},
      },
      { onConflict: 'asset_key' }
    );
  }
}

export async function deleteGameAsset(id: string): Promise<void> {
  writeJson(
    KEYS.ASSETS,
    getGameAssets().filter((a) => a.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('game_assets').delete().eq('id', id);
}

export async function saveAchievement(ach: RunnerAchievement): Promise<void> {
  const list = getAchievements();
  const idx = list.findIndex((a) => a.id === ach.id);
  if (idx >= 0) list[idx] = ach;
  else list.push(ach);
  writeJson(KEYS.ACHIEVEMENTS, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('achievements').upsert({
      id: ach.id,
      code: ach.code,
      title: ach.title,
      description: ach.description,
      icon_name: ach.iconName,
      condition_type: ach.conditionType,
      target_value: ach.targetValue,
      reward_coins: ach.rewardCoins,
      is_active: ach.isActive,
    });
  }
}

export async function deleteAchievement(id: string): Promise<void> {
  writeJson(
    KEYS.ACHIEVEMENTS,
    getAchievements().filter((a) => a.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('achievements').delete().eq('id', id);
}

export async function saveMission(mission: RunnerMission): Promise<void> {
  const list = getMissions();
  const idx = list.findIndex((m) => m.id === mission.id);
  if (idx >= 0) list[idx] = mission;
  else list.push(mission);
  writeJson(KEYS.MISSIONS, list);

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('missions').upsert({
      id: mission.id,
      title: mission.title,
      description: mission.description,
      mission_type: mission.missionType,
      metric: mission.metric,
      target_value: mission.targetValue,
      reward_coins: mission.rewardCoins,
      reward_xp: mission.rewardXp,
      is_active: mission.isActive,
    });
  }
}

export async function deleteMission(id: string): Promise<void> {
  writeJson(
    KEYS.MISSIONS,
    getMissions().filter((m) => m.id !== id)
  );
  const supabase = getSupabaseClient();
  if (supabase) await supabase.from('missions').delete().eq('id', id);
}

export async function saveGameSettings(settings: RunnerGameSettings): Promise<void> {
  writeJson(KEYS.SETTINGS, settings);
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from('game_settings').upsert(
      {
        setting_key: 'global',
        initial_speed: settings.initialSpeed,
        max_speed: settings.maxSpeed,
        gravity: settings.gravity,
        jump_force: settings.jumpForce,
        slide_duration_ms: settings.slideDurationMs,
        spawn_interval_ms: settings.spawnIntervalMs,
        coin_value: settings.coinValue,
        default_background_id: settings.defaultBackgroundId || null,
        default_character_id: settings.defaultCharacterId || null,
        master_volume: settings.masterVolume,
        difficulty: settings.difficulty,
      },
      { onConflict: 'setting_key' }
    );
  }
}

// ─── Player Actions (Character Select, Unlock, Save Run) ───────────────────────
export function updatePlayerProfile(updated: PlayerProfile): void {
  const players = getPlayers();
  const idx = players.findIndex((p) => p.id === updated.id);
  if (idx >= 0) players[idx] = updated;
  else players.push(updated);
  writeJson(KEYS.PLAYERS, players);
  localStorage.setItem(KEYS.ACTIVE_PLAYER_ID, updated.id);
}

export function selectPlayerCharacter(characterId: string): void {
  const player = getCurrentPlayer();
  const char = getCharacterById(characterId);
  if (!char || !char.isActive) {
    throw new Error('Karakter tidak aktif atau tidak ditemukan.');
  }
  if (!player.ownedCharacterIds.includes(characterId)) {
    throw new Error('Karakter belum dimiliki. Buka karakter terlebih dahulu.');
  }
  updatePlayerProfile({
    ...player,
    selectedCharacterId: characterId,
    avatarUrl: char.previewImageUrl || player.avatarUrl,
  });
}

export function unlockPlayerCharacter(characterId: string): PlayerProfile {
  const player = getCurrentPlayer();
  const char = getCharacterById(characterId);
  if (!char || !char.isActive) throw new Error('Karakter tidak ditemukan.');
  if (player.ownedCharacterIds.includes(characterId)) return player;

  if (char.unlockRequirement === 'distance' && player.bestDistance < char.unlockValue) {
    throw new Error(`Butuh rekor jarak minimal ${char.unlockValue}m untuk membuka karakter ini.`);
  }
  if (player.coins < char.price) {
    throw new Error(`Koin tidak cukup! Butuh ${char.price} koin.`);
  }

  const next: PlayerProfile = {
    ...player,
    coins: player.coins - char.price,
    ownedCharacterIds: [...player.ownedCharacterIds, characterId],
    selectedCharacterId: characterId,
    avatarUrl: char.previewImageUrl || player.avatarUrl,
  };
  updatePlayerProfile(next);
  return next;
}

export async function recordGameRun(input: {
  score: number;
  distance: number;
  coinsCollected: number;
  durationSeconds: number;
  jumpsCount: number;
  slidesCount: number;
  characterId: string;
  stageId: string;
}): Promise<GameRunSummary> {
  const player = getCurrentPlayer();
  const char = getCharacterById(input.characterId) || getActiveCharacters()[0];
  const stage = getStages().find((s) => s.id === input.stageId) || getStages()[0];

  const isNewHighScore = input.score > player.bestScore;
  const totalCoinsAfterRun = player.coins + input.coinsCollected;
  const nextTotalRuns = player.totalRuns + 1;
  const nextBestScore = Math.max(player.bestScore, input.score);
  const nextBestDistance = Math.max(player.bestDistance, input.distance);

  // Check achievements
  const achievements = getAchievements().filter((a) => a.isActive);
  const newlyUnlocked: RunnerAchievement[] = [];
  let bonusCoins = 0;

  for (const ach of achievements) {
    if (player.unlockedAchievementIds.includes(ach.id)) continue;
    let reached = false;
    if (ach.conditionType === 'runs' && nextTotalRuns >= ach.targetValue) reached = true;
    if (ach.conditionType === 'distance' && input.distance >= ach.targetValue) reached = true;
    if (ach.conditionType === 'score' && input.score >= ach.targetValue) reached = true;
    if (ach.conditionType === 'coins' && totalCoinsAfterRun >= ach.targetValue) reached = true;
    if (ach.conditionType === 'characters' && player.ownedCharacterIds.length >= ach.targetValue) {
      reached = true;
    }
    if (reached) {
      newlyUnlocked.push(ach);
      bonusCoins += ach.rewardCoins;
    }
  }

  // Check missions completion
  const missions = getMissions().filter((m) => m.isActive);
  const completedMissionIds = [...player.completedMissionIds];
  let missionXp = 0;
  for (const m of missions) {
    if (completedMissionIds.includes(m.id)) continue;
    let met = false;
    if (m.metric === 'distance' && input.distance >= m.targetValue) met = true;
    if (m.metric === 'coins' && input.coinsCollected >= m.targetValue) met = true;
    if (m.metric === 'score' && input.score >= m.targetValue) met = true;
    if (m.metric === 'jumps' && input.jumpsCount >= m.targetValue) met = true;
    if (m.metric === 'slides' && input.slidesCount >= m.targetValue) met = true;
    if (m.metric === 'runs' && nextTotalRuns >= m.targetValue) met = true;
    if (met) {
      completedMissionIds.push(m.id);
      bonusCoins += m.rewardCoins;
      missionXp += m.rewardXp;
    }
  }

  const rewardCoins = input.coinsCollected + bonusCoins;
  const gainedXp = Math.max(10, Math.round(input.distance / 10)) + missionXp;
  const nextXp = player.xp + gainedXp;
  const nextLevel = 1 + Math.floor(nextXp / 250);

  const updatedPlayer: PlayerProfile = {
    ...player,
    coins: player.coins + rewardCoins,
    xp: nextXp,
    level: nextLevel,
    bestScore: nextBestScore,
    bestDistance: nextBestDistance,
    totalRuns: nextTotalRuns,
    unlockedAchievementIds: [
      ...player.unlockedAchievementIds,
      ...newlyUnlocked.map((a) => a.id),
    ],
    completedMissionIds,
  };
  updatePlayerProfile(updatedPlayer);

  // Record game score history linked to userId
  const history = readJson<GameScoreRecord[]>(KEYS.GAME_SCORES, []);
  history.unshift({
    id: `gs-${Date.now()}`,
    userId: player.id,
    username: player.username,
    displayName: player.displayName,
    gameType: 'chondro_adventure',
    score: input.score,
    distance: input.distance,
    coinsCollected: input.coinsCollected,
    zombiesKilled: 0,
    accuracy: 0,
    waveReached: 1,
    durationSeconds: input.durationSeconds,
    achievedAt: new Date().toISOString(),
  });
  writeJson(KEYS.GAME_SCORES, history.slice(0, 200));

  // Upsert leaderboard per userId (never overwrite higher score with lower score)
  const lb = getLeaderboard();
  const existingIdx = lb.findIndex((e) => e.userId === player.id);
  const newEntry: LeaderboardEntry = {
    id: existingIdx >= 0 ? lb[existingIdx].id : `lb-${Date.now()}`,
    userId: player.id,
    username: player.username,
    displayName: player.displayName,
    avatarUrl: char?.previewImageUrl || player.avatarUrl,
    characterId: char?.id || input.characterId,
    characterName: char?.name || 'Runner',
    stageId: stage?.id || input.stageId,
    stageName: stage?.name || 'Stage',
    score: input.score,
    distance: input.distance,
    coinsCollected: input.coinsCollected,
    achievedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    const prev = lb[existingIdx];
    if (
      newEntry.score > prev.score ||
      (newEntry.score === prev.score && newEntry.distance > prev.distance)
    ) {
      lb[existingIdx] = newEntry;
    }
  } else {
    lb.push(newEntry);
  }
  lb.sort(
    (a, b) =>
      b.score - a.score ||
      b.distance - a.distance ||
      new Date(a.achievedAt).getTime() - new Date(b.achievedAt).getTime()
  );
  writeJson(KEYS.LEADERBOARD, lb.slice(0, 50));

  // Persist to Supabase via server-side validated RPC if active
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user?.id) {
        await supabase.rpc('submit_game_score', {
          p_game_type: 'chondro_adventure',
          p_score: input.score,
          p_distance: input.distance,
          p_coins_collected: input.coinsCollected,
          p_zombies_killed: 0,
          p_accuracy: 0,
          p_wave_reached: 1,
          p_duration_seconds: Math.max(1, input.durationSeconds),
          p_character_id: input.characterId,
          p_stage_id: input.stageId,
        });
      }
    } catch (err) {
      console.warn('Gagal sinkronisasi skor ke Supabase:', err);
    }
  }

  return {
    score: input.score,
    distance: input.distance,
    coinsCollected: input.coinsCollected,
    durationSeconds: input.durationSeconds,
    jumpsCount: input.jumpsCount,
    slidesCount: input.slidesCount,
    rewardCoins,
    isNewHighScore,
    characterId: char?.id || input.characterId,
    characterName: char?.name || 'Runner',
    stageId: stage?.id || input.stageId,
    stageName: stage?.name || 'Stage',
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

// ─── Auth & Admin Role Protection ─────────────────────────────────────────────
export function isPlayerAuthenticated(): boolean {
  return Boolean(localStorage.getItem(KEYS.PLAYER_SESSION));
}

export async function logoutPlayer(): Promise<void> {
  localStorage.removeItem(KEYS.PLAYER_SESSION);
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
  emitChange();
}

export async function requestPasswordReset(identifier: string): Promise<void> {
  const clean = identifier.trim().toLowerCase();
  if (!clean) {
    throw new Error('Masukkan username atau email terdaftar.');
  }
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const resolvedEmail = clean.includes('@') ? clean : `${clean.replace(/\s+/g, '_')}@chondro.local`;
    const { error } = await supabase.auth.resetPasswordForEmail(resolvedEmail, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw new Error(error.message);
    return;
  }
  const normalizedUser = clean.replace(/\s+/g, '_');
  const exists = getPlayers().some(
    (p) => p.username.toLowerCase() === normalizedUser || p.email.toLowerCase() === clean
  );
  if (!exists) {
    throw new Error('Username tidak ditemukan dalam sistem.');
  }
}

export async function resetLocalPassword(identifier: string, newPassword: string): Promise<void> {
  const clean = identifier.trim().toLowerCase();
  const normalizedUser = clean.replace(/\s+/g, '_');
  if (newPassword.length < 6) {
    throw new Error('Password baru minimal 6 karakter.');
  }
  const creds = readJson<Record<string, { playerId: string; email?: string; hash: string }>>(
    KEYS.CREDENTIALS,
    {}
  );
  const player = getPlayers().find(
    (p) => p.username.toLowerCase() === normalizedUser || p.email.toLowerCase() === clean
  );
  if (!player) {
    throw new Error('Akun dengan username tersebut tidak ditemukan.');
  }
  const hash = await sha256(newPassword);
  creds[player.username.toLowerCase()] = { playerId: player.id, email: player.email, hash };
  writeJson(KEYS.CREDENTIALS, creds);
}

export function getGameScores(userId?: string): GameScoreRecord[] {
  initRunnerStore();
  const all = readJson<GameScoreRecord[]>(KEYS.GAME_SCORES, []);
  return userId ? all.filter((s) => s.userId === userId) : all;
}

export async function loginPlayer(usernameOrEmail: string, password: string): Promise<PlayerProfile> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: usernameOrEmail.includes('@')
        ? usernameOrEmail.trim()
        : `${usernameOrEmail.trim()}@chondro.local`,
      password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Email atau password salah!');
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    if (profile?.is_banned) {
      await supabase.auth.signOut();
      throw new Error('Akun ini sedang diblokir oleh admin.');
    }
    const mapped: PlayerProfile = {
      ...DEFAULT_PLAYER_PROFILE,
      id: data.user.id,
      username: profile?.username || usernameOrEmail,
      email: profile?.email || data.user.email || '',
      displayName: profile?.display_name || profile?.username || usernameOrEmail,
      avatarUrl: profile?.avatar_url || DEFAULT_CHARACTERS[0].previewImageUrl,
      role: profile?.role || 'player',
      coins: profile?.coins ?? 100,
      xp: profile?.xp ?? 0,
      level: profile?.level ?? 1,
      bestScore: profile?.best_score ?? 0,
      bestDistance: profile?.best_distance ?? 0,
      totalRuns: profile?.total_runs ?? 0,
      snapBestScore: profile?.snap_best_score ?? 0,
      snapTotalKills: profile?.snap_total_kills ?? 0,
      snapBestAccuracy: profile?.snap_best_accuracy ?? 0,
      snapTotalRuns: profile?.snap_total_runs ?? 0,
      selectedCharacterId: profile?.selected_character_id || DEFAULT_CHARACTERS[0].id,
      isBanned: Boolean(profile?.is_banned),
    };
    localStorage.setItem(KEYS.PLAYER_SESSION, mapped.id);
    updatePlayerProfile(mapped);
    return mapped;
  }

  // Local credential fallback with SHA-256 hash verification (supports username or email)
  const creds = readJson<Record<string, { playerId: string; email?: string; hash: string }>>(
    KEYS.CREDENTIALS,
    {}
  );
  const rawKey = usernameOrEmail.trim().toLowerCase();
  const normalizedUserKey = rawKey.replace(/\s+/g, '_');
  const hash = await sha256(password);

  const matchedCred =
    creds[normalizedUserKey] ||
    creds[rawKey] ||
    Object.values(creds).find((c) => c.email?.toLowerCase() === rawKey);

  if (matchedCred) {
    if (matchedCred.hash !== hash) {
      throw new Error('Username atau password salah!');
    }
    const found = getPlayers().find((p) => p.id === matchedCred.playerId);
    if (found) {
      if (found.isBanned) throw new Error('Akun ini sedang dinonaktifkan oleh admin.');
      localStorage.setItem(KEYS.PLAYER_SESSION, found.id);
      updatePlayerProfile(found);
      return found;
    }
  }
  throw new Error('Akun tidak ditemukan. Periksa username/password atau daftar akun baru.');
}

export async function registerPlayer(
  username: string,
  password: string,
  email?: string
): Promise<PlayerProfile> {
  const cleanDisplay = username.trim();
  const cleanUser = cleanDisplay.toLowerCase().replace(/\s+/g, '_');
  const cleanEmail = (email || `${cleanUser}@chondro.local`).trim().toLowerCase();
  if (cleanDisplay.length < 3) throw new Error('Nama pemain (username) minimal 3 karakter.');
  if (password.length < 6) throw new Error('Password minimal 6 karakter.');

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { username: cleanUser, display_name: username.trim() },
      },
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Registrasi gagal.');
    }
    const created: PlayerProfile = {
      ...DEFAULT_PLAYER_PROFILE,
      id: data.user.id,
      username: cleanUser,
      email: cleanEmail,
      displayName: username.trim(),
      coins: 100,
      xp: 0,
      level: 1,
      bestScore: 0,
      bestDistance: 0,
      totalRuns: 0,
      snapBestScore: 0,
      snapTotalKills: 0,
      snapBestAccuracy: 0,
      snapTotalRuns: 0,
      selectedCharacterId: DEFAULT_CHARACTERS[0].id,
      ownedCharacterIds: [DEFAULT_CHARACTERS[0].id],
    };
    localStorage.setItem(KEYS.PLAYER_SESSION, created.id);
    updatePlayerProfile(created);
    return created;
  }

  // Local unique check (both username and email) + SHA-256 password hash
  const creds = readJson<Record<string, { playerId: string; email?: string; hash: string }>>(
    KEYS.CREDENTIALS,
    {}
  );
  if (creds[cleanUser]) {
    throw new Error('Username sudah digunakan. Pilih username lain.');
  }
  const emailTaken =
    Object.values(creds).some((c) => c.email?.toLowerCase() === cleanEmail) ||
    getPlayers().some((p) => p.email.toLowerCase() === cleanEmail);
  if (emailTaken) {
    throw new Error('Email sudah terdaftar. Gunakan email lain atau masuk.');
  }

  const hash = await sha256(password);
  const created: PlayerProfile = {
    ...DEFAULT_PLAYER_PROFILE,
    id: `player-${Date.now()}`,
    username: cleanUser,
    email: cleanEmail,
    displayName: username.trim(),
    coins: 100,
    xp: 0,
    level: 1,
    bestScore: 0,
    bestDistance: 0,
    totalRuns: 0,
    snapBestScore: 0,
    snapTotalKills: 0,
    snapBestAccuracy: 0,
    snapTotalRuns: 0,
    selectedCharacterId: DEFAULT_CHARACTERS[0].id,
    ownedCharacterIds: [DEFAULT_CHARACTERS[0].id],
    createdAt: new Date().toISOString(),
  };
  creds[cleanUser] = { playerId: created.id, email: cleanEmail, hash };
  writeJson(KEYS.CREDENTIALS, creds);
  localStorage.setItem(KEYS.PLAYER_SESSION, created.id);
  updatePlayerProfile(created);
  return created;
}

export async function loginAdmin(email: string, password: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'Email atau password admin salah.');
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
    if (profile?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('Akses ditolak: Akun ini tidak memiliki role Administrator.');
    }
    sessionStorage.setItem(KEYS.ADMIN_SESSION, data.user.id);
    return true;
  }

  // Local fallback admin credentials (verifies against SHA-256 hash)
  const expectedEmail = 'admin@chondroadventure.id';
  const expectedPassHash = await sha256('chondro2026');
  const inputHash = await sha256(password);

  if (email.trim().toLowerCase() === expectedEmail && inputHash === expectedPassHash) {
    sessionStorage.setItem(KEYS.ADMIN_SESSION, 'admin-local-1');
    return true;
  }
  throw new Error('Email atau password admin tidak valid.');
}

export function isAdminAuthenticated(): boolean {
  return Boolean(sessionStorage.getItem(KEYS.ADMIN_SESSION));
}

export async function logoutAdmin(): Promise<void> {
  sessionStorage.removeItem(KEYS.ADMIN_SESSION);
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
}

export function deleteLeaderboardEntry(id: string): void {
  writeJson(
    KEYS.LEADERBOARD,
    getLeaderboard().filter((e) => e.id !== id)
  );
}

// ─── Chondro Snap (Zombie Shooting) — Separate Settings & Progress ─────────────
export function getSnapSettings(): SnapGameSettings {
  initRunnerStore();
  return readJson<SnapGameSettings>(KEYS.SNAP_SETTINGS, DEFAULT_SNAP_SETTINGS);
}

export function saveSnapSettings(settings: SnapGameSettings): void {
  writeJson(KEYS.SNAP_SETTINGS, settings);
}

export function getSnapLeaderboard(): SnapLeaderboardEntry[] {
  initRunnerStore();
  return readJson<SnapLeaderboardEntry[]>(KEYS.SNAP_LEADERBOARD, DEFAULT_SNAP_LEADERBOARD).sort(
    (a, b) =>
      b.score - a.score ||
      b.zombiesKilled - a.zombiesKilled ||
      b.accuracy - a.accuracy ||
      new Date(a.achievedAt).getTime() - new Date(b.achievedAt).getTime()
  );
}

export function deleteSnapLeaderboardEntry(id: string): void {
  writeJson(
    KEYS.SNAP_LEADERBOARD,
    getSnapLeaderboard().filter((e) => e.id !== id)
  );
}

export function recordSnapRun(input: {
  score: number;
  zombiesKilled: number;
  shotsFired: number;
  shotsHit: number;
  waveReached: number;
}): SnapRunSummary {
  const player = getCurrentPlayer();
  const accuracy =
    input.shotsFired > 0 ? Math.min(100, Math.round((input.shotsHit / input.shotsFired) * 100)) : 0;
  const rewardCoins = Math.max(5, Math.round(input.zombiesKilled * 3 + input.waveReached * 5));
  const prevBest = player.snapBestScore ?? 0;
  const isNewHighScore = input.score > prevBest;

  const updatedPlayer: PlayerProfile = {
    ...player,
    coins: player.coins + rewardCoins,
    xp: player.xp + Math.max(10, input.zombiesKilled * 4),
    level: 1 + Math.floor((player.xp + Math.max(10, input.zombiesKilled * 4)) / 250),
    snapBestScore: Math.max(prevBest, input.score),
    snapTotalKills: (player.snapTotalKills ?? 0) + input.zombiesKilled,
    snapBestAccuracy: Math.max(player.snapBestAccuracy ?? 0, accuracy),
    snapTotalRuns: (player.snapTotalRuns ?? 0) + 1,
  };
  updatePlayerProfile(updatedPlayer);

  // Record game score history linked to userId
  const history = readJson<GameScoreRecord[]>(KEYS.GAME_SCORES, []);
  history.unshift({
    id: `gs-snap-${Date.now()}`,
    userId: player.id,
    username: player.username,
    displayName: player.displayName,
    gameType: 'chondro_snap',
    score: input.score,
    distance: 0,
    coinsCollected: rewardCoins,
    zombiesKilled: input.zombiesKilled,
    accuracy,
    waveReached: input.waveReached,
    durationSeconds: Math.max(5, input.waveReached * 15),
    achievedAt: new Date().toISOString(),
  });
  writeJson(KEYS.GAME_SCORES, history.slice(0, 200));

  // Upsert Snap leaderboard per userId (never overwrite higher score with lower score)
  const lb = getSnapLeaderboard();
  const existingIdx = lb.findIndex((e) => e.userId === player.id);
  const newEntry: SnapLeaderboardEntry = {
    id: existingIdx >= 0 ? lb[existingIdx].id : `snap-lb-${Date.now()}`,
    userId: player.id,
    username: player.username,
    displayName: player.displayName,
    avatarUrl: player.avatarUrl,
    score: input.score,
    zombiesKilled: input.zombiesKilled,
    waveReached: input.waveReached,
    accuracy,
    achievedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    const prev = lb[existingIdx];
    if (
      newEntry.score > prev.score ||
      (newEntry.score === prev.score && newEntry.zombiesKilled > prev.zombiesKilled)
    ) {
      lb[existingIdx] = newEntry;
    }
  } else {
    lb.push(newEntry);
  }
  lb.sort(
    (a, b) =>
      b.score - a.score ||
      b.zombiesKilled - a.zombiesKilled ||
      b.accuracy - a.accuracy ||
      new Date(a.achievedAt).getTime() - new Date(b.achievedAt).getTime()
  );
  writeJson(KEYS.SNAP_LEADERBOARD, lb.slice(0, 50));

  // Persist to Supabase via server-side validated RPC if active
  const supabase = getSupabaseClient();
  if (supabase) {
    void (async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user?.id) {
          await supabase.rpc('submit_game_score', {
            p_game_type: 'chondro_snap',
            p_score: input.score,
            p_distance: 0,
            p_coins_collected: 0,
            p_zombies_killed: input.zombiesKilled,
            p_accuracy: accuracy,
            p_wave_reached: input.waveReached,
            p_duration_seconds: Math.max(5, input.waveReached * 15),
          });
        }
      } catch (err) {
        console.warn('Gagal sinkronisasi skor Snap ke Supabase:', err);
      }
    })();
  }

  return {
    score: input.score,
    zombiesKilled: input.zombiesKilled,
    shotsFired: input.shotsFired,
    shotsHit: input.shotsHit,
    accuracy,
    waveReached: input.waveReached,
    rewardCoins,
    isNewHighScore,
  };
}

export const runnerService = {
  init: initRunnerStore,
  subscribe: subscribeRunnerStore,
  syncFromSupabase,
  getCharacters,
  getActiveCharacters,
  getCharacterById,
  saveCharacter,
  deleteCharacter,
  getStages,
  saveStage,
  deleteStage,
  getBackgrounds,
  saveBackground,
  deleteBackground,
  getObstacles,
  saveObstacle,
  deleteObstacle,
  getItems,
  saveItem,
  getGameAssets,
  getBrandingLogoUrl,
  getFaviconUrl,
  saveGameAsset,
  deleteGameAsset,
  getAchievements,
  saveAchievement,
  deleteAchievement,
  getMissions,
  saveMission,
  deleteMission,
  getGameSettings,
  saveGameSettings,
  getSnapSettings,
  saveSnapSettings,
  getSnapLeaderboard,
  deleteSnapLeaderboardEntry,
  recordSnapRun,
  getPlayers,
  getCurrentPlayer,
  updatePlayerProfile,
  selectPlayerCharacter,
  unlockPlayerCharacter,
  recordGameRun,
  getLeaderboard,
  deleteLeaderboardEntry,
  getGameScores,
  getAdminAccounts,
  isPlayerAuthenticated,
  loginPlayer,
  registerPlayer,
  logoutPlayer,
  requestPasswordReset,
  resetLocalPassword,
  loginAdmin,
  isAdminAuthenticated,
  logoutAdmin,
};
