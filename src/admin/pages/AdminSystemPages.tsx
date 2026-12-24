import React, { useState } from 'react';
import { Plus, Trash2, Upload, Volume2, Save, ImagePlus, Shield } from 'lucide-react';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import { uploadAssetFile } from '../../services/storageUploadService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import type {
  DifficultyLevel,
  GameAssetConfig,
  RunnerAchievement,
  RunnerMission,
} from '../../types/runner';

// ─── 8. MISSION MANAGEMENT ────────────────────────────────────────────────────
export const AdminMissionPage: React.FC = () => {
  const { missions } = useRunnerStore();
  const [draft, setDraft] = useState<RunnerMission | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Mission Management</h2>
          <p className="text-xs text-slate-500">Kelola misi harian dan karir untuk hadiah koin &amp; XP.</p>
        </div>
        <button
          onClick={() =>
            setDraft({
              id: `mis-${Date.now()}`,
              title: '',
              description: '',
              missionType: 'daily',
              metric: 'distance',
              targetValue: 300,
              rewardCoins: 40,
              rewardXp: 30,
              isActive: true,
            })
          }
          className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tambah Misi
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {missions.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex justify-between items-center gap-3">
            <div>
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-black uppercase">
                {m.missionType} • {m.metric} &ge; {m.targetValue}
              </span>
              <div className="font-black text-sm text-slate-900 mt-1">{m.title}</div>
              <div className="text-xs text-slate-500">{m.description}</div>
              <div className="text-[11px] font-bold text-amber-700 mt-1">
                +{m.rewardCoins} Koin • +{m.rewardXp} XP
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={() => setDraft({ ...m })}
                className="px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Hapus misi "${m.title}"?`)) {
                    void runnerService.deleteMission(m.id);
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full space-y-3 shadow-2xl">
            <h3 className="font-display font-black text-lg">Form Misi</h3>
            <input
              type="text"
              placeholder="Judul Misi"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
            />
            <input
              type="text"
              placeholder="Deskripsi"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={draft.missionType}
                onChange={(e) =>
                  setDraft({ ...draft, missionType: e.target.value as RunnerMission['missionType'] })
                }
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              >
                <option value="daily">Daily</option>
                <option value="career">Career</option>
              </select>
              <select
                value={draft.metric}
                onChange={(e) =>
                  setDraft({ ...draft, metric: e.target.value as RunnerMission['metric'] })
                }
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              >
                <option value="distance">Distance (m)</option>
                <option value="coins">Coins</option>
                <option value="score">Score</option>
                <option value="jumps">Jumps</option>
                <option value="slides">Slides</option>
                <option value="runs">Runs</option>
              </select>
              <input
                type="number"
                placeholder="Target"
                value={draft.targetValue}
                onChange={(e) => setDraft({ ...draft, targetValue: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              />
              <input
                type="number"
                placeholder="Reward Coins"
                value={draft.rewardCoins}
                onChange={(e) => setDraft({ ...draft, rewardCoins: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveMission(draft);
                  setDraft(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── 9. PLAYER MANAGEMENT ─────────────────────────────────────────────────────
export const AdminPlayersPage: React.FC = () => {
  const { players, gameScores } = useRunnerStore();
  const [search, setSearch] = useState('');
  const [inspectPlayerId, setInspectPlayerId] = useState<string | null>(null);

  const filtered = players.filter(
    (p) =>
      p.displayName.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  const inspectedPlayer = players.find((p) => p.id === inspectPlayerId);
  const inspectedScores = inspectPlayerId
    ? gameScores.filter((s) => s.userId === inspectPlayerId)
    : [];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Player Management</h2>
        <p className="text-xs text-slate-500">
          Kelola daftar pemain, statistik Chondro Adventure &amp; Chondro Snap, riwayat permainan, dan blokir akun.
        </p>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cari username, email, atau nama pemain..."
        className="w-full max-w-sm px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
      />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 font-black uppercase text-slate-600">
            <tr>
              <th className="p-3.5">Pemain</th>
              <th className="p-3.5">Level &amp; Koin</th>
              <th className="p-3.5">Chondro Adventure</th>
              <th className="p-3.5">Chondro Snap</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={p.avatarUrl}
                      alt={p.displayName}
                      className="w-9 h-9 rounded-full bg-amber-50 border border-amber-300 object-contain shrink-0"
                    />
                    <div>
                      <div className="font-black text-slate-900">{p.displayName}</div>
                      <div className="text-[11px] text-slate-500">
                        @{p.username} • {p.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3.5 font-bold">
                  Lv.{p.level} • {p.coins} Koin
                </td>
                <td className="p-3.5 font-semibold text-slate-700">
                  <div>{p.bestScore.toLocaleString('id-ID')} pts</div>
                  <div className="text-[11px] text-slate-500">
                    {p.bestDistance}m • {p.totalRuns} run
                  </div>
                </td>
                <td className="p-3.5 font-semibold text-purple-800">
                  <div>{(p.snapBestScore ?? 0).toLocaleString('id-ID')} pts</div>
                  <div className="text-[11px] text-purple-600">
                    {p.snapTotalKills ?? 0} kill • {p.snapBestAccuracy ?? 0}% acc
                  </div>
                </td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      p.isBanned ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {p.isBanned ? 'Diblokir' : 'Aktif'}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    onClick={() => setInspectPlayerId(p.id)}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 font-bold"
                  >
                    Riwayat
                  </button>
                  <button
                    onClick={() => runnerService.updatePlayerProfile({ ...p, coins: p.coins + 100 })}
                    className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold"
                  >
                    +100 Koin
                  </button>
                  <button
                    onClick={() => runnerService.updatePlayerProfile({ ...p, isBanned: !p.isBanned })}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      p.isBanned ? 'bg-emerald-100 text-emerald-800' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {p.isBanned ? 'Aktifkan' : 'Blokir'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Player Game History Modal */}
      {inspectedPlayer && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-xl w-full space-y-3 shadow-2xl max-h-[85dvh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div>
                <h3 className="font-display font-black text-base text-slate-900">
                  Riwayat Permainan: {inspectedPlayer.displayName}
                </h3>
                <p className="text-[11px] text-slate-500">
                  ID: {inspectedPlayer.id} • @{inspectedPlayer.username}
                </p>
              </div>
              <button
                onClick={() => setInspectPlayerId(null)}
                className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold"
              >
                Tutup
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 text-xs">
              {inspectedScores.length === 0 ? (
                <div className="py-8 text-center text-slate-400 font-bold">
                  Belum ada riwayat sesi permainan yang tercatat untuk akun ini.
                </div>
              ) : (
                inspectedScores.map((gs) => (
                  <div key={gs.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          gs.gameType === 'chondro_adventure'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-purple-100 text-purple-900'
                        }`}
                      >
                        {gs.gameType === 'chondro_adventure' ? 'Adventure' : 'Chondro Snap'}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {new Date(gs.achievedAt).toLocaleString('id-ID')}
                      </div>
                    </div>
                    <div className="text-right font-bold">
                      <div className="text-slate-900">{gs.score.toLocaleString('id-ID')} pts</div>
                      <div className="text-[11px] text-slate-500">
                        {gs.gameType === 'chondro_adventure'
                          ? `${gs.distance}m • +${gs.coinsCollected} koin`
                          : `${gs.zombiesKilled} zombie • ${gs.accuracy}% acc`}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── 10. LEADERBOARD MODERATION ───────────────────────────────────────────────
export const AdminLeaderboardModPage: React.FC = () => {
  const { leaderboard, snapLeaderboard } = useRunnerStore();
  const [tab, setTab] = useState<'adventure' | 'snap'>('adventure');

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Leaderboard Management</h2>
          <p className="text-xs text-slate-500">
            Pantau dan moderasi peringkat skor tertinggi kedua permainan.
          </p>
        </div>

        <div className="inline-flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setTab('adventure')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black ${
              tab === 'adventure' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            Chondro Adventure
          </button>
          <button
            onClick={() => setTab('snap')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black ${
              tab === 'snap' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Chondro Snap
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        {tab === 'adventure' ? (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-black uppercase text-slate-600">
              <tr>
                <th className="p-3.5">#</th>
                <th className="p-3.5">Pemain</th>
                <th className="p-3.5">Karakter / Stage</th>
                <th className="p-3.5">Skor &amp; Jarak</th>
                <th className="p-3.5 text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((e, i) => (
                <tr key={e.id}>
                  <td className="p-3.5 font-black">{i + 1}</td>
                  <td className="p-3.5 font-black text-slate-900">{e.displayName}</td>
                  <td className="p-3.5 font-semibold text-slate-600">
                    {e.characterName} • {e.stageName}
                  </td>
                  <td className="p-3.5 font-black text-amber-700">
                    {e.score.toLocaleString('id-ID')} ({e.distance}m)
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => {
                        if (window.confirm('Hapus entri skor ini?')) {
                          runnerService.deleteLeaderboardEntry(e.id);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-black uppercase text-slate-600">
              <tr>
                <th className="p-3.5">#</th>
                <th className="p-3.5">Pemain</th>
                <th className="p-3.5">Zombie &amp; Akurasi</th>
                <th className="p-3.5">Skor &amp; Wave</th>
                <th className="p-3.5 text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapLeaderboard.map((e, i) => (
                <tr key={e.id}>
                  <td className="p-3.5 font-black">{i + 1}</td>
                  <td className="p-3.5 font-black text-slate-900">{e.displayName}</td>
                  <td className="p-3.5 font-semibold text-slate-600">
                    {e.zombiesKilled} Zombie • {e.accuracy}% akurasi
                  </td>
                  <td className="p-3.5 font-black text-purple-700">
                    {e.score.toLocaleString('id-ID')} (Wave {e.waveReached})
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => {
                        if (window.confirm('Hapus entri skor Chondro Snap ini?')) {
                          runnerService.deleteSnapLeaderboardEntry(e.id);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ─── 11. ACHIEVEMENT MANAGEMENT ───────────────────────────────────────────────
export const AdminAchievementPage: React.FC = () => {
  const { achievements } = useRunnerStore();
  const [draft, setDraft] = useState<RunnerAchievement | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Achievement Management</h2>
          <p className="text-xs text-slate-500">Atur lencana pencapaian dan target pembukanya.</p>
        </div>
        <button
          onClick={() =>
            setDraft({
              id: `ach-${Date.now()}`,
              code: `ACH_${Date.now()}`,
              title: '',
              description: '',
              iconName: 'trophy',
              conditionType: 'distance',
              targetValue: 500,
              rewardCoins: 50,
              isActive: true,
            })
          }
          className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tambah Achievement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {achievements.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex justify-between items-center gap-3">
            <div>
              <div className="font-black text-sm text-slate-900">{a.title}</div>
              <div className="text-xs text-slate-500">{a.description}</div>
              <div className="text-[11px] font-bold text-emerald-700 mt-1">
                Syarat: {a.conditionType} &ge; {a.targetValue} • Hadiah: +{a.rewardCoins} Koin
              </div>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={() => setDraft({ ...a })}
                className="px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Hapus achievement "${a.title}"?`)) {
                    void runnerService.deleteAchievement(a.id);
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full space-y-3 shadow-2xl">
            <h3 className="font-display font-black text-lg">Form Achievement</h3>
            <input
              type="text"
              placeholder="Judul Achievement"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
            />
            <input
              type="text"
              placeholder="Deskripsi"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={draft.conditionType}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    conditionType: e.target.value as RunnerAchievement['conditionType'],
                  })
                }
                className="px-2.5 py-2 rounded-xl border text-xs font-bold"
              >
                <option value="distance">Distance</option>
                <option value="score">Score</option>
                <option value="coins">Coins</option>
                <option value="runs">Runs</option>
                <option value="characters">Characters</option>
              </select>
              <input
                type="number"
                placeholder="Target"
                value={draft.targetValue}
                onChange={(e) => setDraft({ ...draft, targetValue: Number(e.target.value) })}
                className="px-2.5 py-2 rounded-xl border text-xs font-bold"
              />
              <input
                type="number"
                placeholder="Reward"
                value={draft.rewardCoins}
                onChange={(e) => setDraft({ ...draft, rewardCoins: Number(e.target.value) })}
                className="px-2.5 py-2 rounded-xl border text-xs font-bold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveAchievement(draft);
                  setDraft(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── 12. AUDIO MANAGEMENT ─────────────────────────────────────────────────────
export const AdminAudioPage: React.FC = () => {
  const { assets } = useRunnerStore();
  const audioAssets = assets.filter((a) => a.category === 'bgm' || a.category === 'sfx');

  const handleUploadAudio = async (asset: GameAssetConfig, file: File) => {
    const up = await uploadAssetFile('audio', file);
    await runnerService.saveGameAsset({
      ...asset,
      filePath: up.filePath,
      fileUrl: up.fileUrl,
      mimeType: up.mimeType,
      fileSize: up.fileSize,
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Audio Management</h2>
        <p className="text-xs text-slate-500">
          Upload Background Music (BGM) &amp; Sound Effect (SFX), atur volume, dan preview audio.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {audioAssets.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase">
                {a.category} • {a.assetKey}
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={a.isActive}
                  onChange={(e) => void runnerService.saveGameAsset({ ...a, isActive: e.target.checked })}
                />
                Aktif
              </label>
            </div>
            <div className="font-black text-sm text-slate-900">{a.name}</div>
            {a.fileUrl ? (
              <audio controls src={a.fileUrl} className="w-full h-9" />
            ) : (
              <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4" /> Menggunakan Web Audio Synthesizer Bawaan
              </div>
            )}
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-slate-600 shrink-0">
                Vol {Math.round(a.volume * 100)}%
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={a.volume}
                onChange={(e) =>
                  void runnerService.saveGameAsset({ ...a, volume: Number(e.target.value) })
                }
                className="w-full accent-amber-500"
              />
            </div>
            <label className="block cursor-pointer py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold text-center">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" />
              {a.fileUrl ? 'Ganti File Audio (MP3/OGG/WAV)' : 'Upload Audio Custom'}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && void handleUploadAudio(a, e.target.files[0])}
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── 13. GAME SETTINGS (TERPISAH: CHONDRO ADVENTURE & CHONDRO SNAP) ────────────
export const AdminGameSettingsPage: React.FC = () => {
  const { settings, snapSettings, characters, backgrounds } = useRunnerStore();
  const [activeGameTab, setActiveGameTab] = useState<'adventure' | 'snap'>('adventure');
  const [draft, setDraft] = useState(settings);
  const [snapDraft, setSnapDraft] = useState(snapSettings);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSaveAdventure = async (e: React.FormEvent) => {
    e.preventDefault();
    await runnerService.saveGameSettings(draft);
    setSavedMsg('Pengaturan CHONDRO ADVENTURE (Endless Runner) berhasil disimpan!');
  };

  const handleSaveSnap = (e: React.FormEvent) => {
    e.preventDefault();
    runnerService.saveSnapSettings(snapDraft);
    setSavedMsg('Pengaturan CHONDRO SNAP (Zombie Shooting) berhasil disimpan!');
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Game Settings</h2>
        <p className="text-xs text-slate-500">
          Konfigurasi terpisah untuk masing-masing permainan agar tidak saling memengaruhi.
        </p>
      </div>

      {/* Game Selector Tabs */}
      <div className="inline-flex gap-1.5 bg-slate-200/80 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setActiveGameTab('adventure');
            setSavedMsg('');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-colors ${
            activeGameTab === 'adventure'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Chondro Adventure
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveGameTab('snap');
            setSavedMsg('');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-colors ${
            activeGameTab === 'snap'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Chondro Snap
        </button>
      </div>

      {savedMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800">
          {savedMsg}
        </div>
      )}

      {activeGameTab === 'adventure' ? (
        <form onSubmit={handleSaveAdventure} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {(
            [
              ['initialSpeed', 'Kecepatan Awal (px/s)'],
              ['maxSpeed', 'Kecepatan Maksimum (px/s)'],
              ['gravity', 'Gravity'],
              ['jumpForce', 'Kekuatan Lompatan'],
              ['slideDurationMs', 'Durasi Slide (ms)'],
              ['spawnIntervalMs', 'Frekuensi Rintangan (ms)'],
              ['coinValue', 'Nilai Koin Dasar'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
              <input
                type="number"
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tingkat Kesulitan</label>
            <select
              value={draft.difficulty}
              onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as DifficultyLevel })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              {(['easy', 'normal', 'hard', 'expert'] as DifficultyLevel[]).map((d) => (
                <option key={d} value={d}>
                  {d.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Default Character</label>
            <select
              value={draft.defaultCharacterId || ''}
              onChange={(e) => setDraft({ ...draft, defaultCharacterId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Default Background</label>
            <select
              value={draft.defaultBackgroundId || ''}
              onChange={(e) => setDraft({ ...draft, defaultBackgroundId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              {backgrounds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black"
            >
              <Save className="w-4 h-4" /> Simpan Settings Adventure
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSaveSnap} className="bg-white rounded-2xl border border-purple-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {(
            [
              ['weaponDamage', 'Damage Senjata'],
              ['fireRateMs', 'Kecepatan Tembakan / Jeda (ms)'],
              ['maxAmmo', 'Jumlah Amunisi per Mag'],
              ['reloadTimeMs', 'Waktu Reload (ms)'],
              ['playerHealth', 'Health Pemain'],
              ['zombieHealth', 'Health Dasar Zombie'],
              ['zombiesPerWave', 'Jumlah Zombie per Wave'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
              <input
                type="number"
                value={snapDraft[key]}
                onChange={(e) => setSnapDraft({ ...snapDraft, [key]: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Multiplier Kecepatan Zombie</label>
            <input
              type="number"
              step="0.1"
              min="0.4"
              max="3"
              value={snapDraft.zombieSpeed}
              onChange={(e) => setSnapDraft({ ...snapDraft, zombieSpeed: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tingkat Kesulitan Snap</label>
            <select
              value={snapDraft.difficulty}
              onChange={(e) =>
                setSnapDraft({ ...snapDraft, difficulty: e.target.value as DifficultyLevel })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              {(['easy', 'normal', 'hard', 'expert'] as DifficultyLevel[]).map((d) => (
                <option key={d} value={d}>
                  {d.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black"
            >
              <Save className="w-4 h-4" /> Simpan Settings Chondro Snap
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// ─── 14. BRANDING & ASSETS (NO AUTO-GENERATED LOGO!) ───────────────────────────
export const AdminBrandingPage: React.FC = () => {
  const { assets } = useRunnerStore();
  const logoAsset = assets.find((a) => a.assetKey === 'main_logo');
  const faviconAsset = assets.find((a) => a.assetKey === 'favicon');
  const supportAssets = assets.filter((a) => a.category === 'branding');
  const [statusMsg, setStatusMsg] = useState('');

  const uploadBrand = async (
    assetKey: string,
    category: 'logo' | 'favicon' | 'branding',
    name: string,
    file: File
  ) => {
    const up = await uploadAssetFile('branding', file);
    const existing = assets.find((a) => a.assetKey === assetKey);
    await runnerService.saveGameAsset({
      id: existing?.id || `asset-${Date.now()}`,
      assetKey,
      category,
      name,
      filePath: up.filePath,
      fileUrl: up.fileUrl,
      mimeType: up.mimeType,
      fileSize: up.fileSize,
      volume: 1,
      loop: false,
      isActive: true,
    });
    setStatusMsg(`${name} berhasil diupload dan langsung aktif di game!`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Branding &amp; Assets</h2>
        <p className="text-xs text-slate-500">
          Upload logo resmi CHONDRO ADVENTURE, favicon, dan gambar pendukung tanpa logo otomatis.
        </p>
      </div>

      {statusMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Main Logo Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="font-black text-sm text-slate-900">Logo Utama Game</div>
          <div className="h-36 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-4">
            {logoAsset?.fileUrl ? (
              <img
                src={logoAsset.fileUrl}
                alt="Logo Utama"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <div className="text-center text-slate-400 text-xs font-bold">
                <ImagePlus className="w-8 h-8 mx-auto mb-1" />
                Placeholder Logo — Belum diupload admin
              </div>
            )}
          </div>
          <label className="block cursor-pointer py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs text-center">
            <Upload className="w-4 h-4 inline mr-1.5" />
            {logoAsset?.fileUrl ? 'Ganti Logo Resmi' : 'Upload Logo Resmi (PNG)'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                e.target.files?.[0] &&
                void uploadBrand('main_logo', 'logo', 'Logo Resmi Chondro Adventure', e.target.files[0])
              }
            />
          </label>
        </div>

        {/* Favicon Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="font-black text-sm text-slate-900">Favicon Browser</div>
          <div className="h-36 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-4">
            {faviconAsset?.fileUrl ? (
              <img
                src={faviconAsset.fileUrl}
                alt="Favicon"
                className="w-16 h-16 object-contain"
              />
            ) : (
              <div className="text-center text-slate-400 text-xs font-bold">
                Belum ada favicon custom
              </div>
            )}
          </div>
          <label className="block cursor-pointer py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs text-center">
            <Upload className="w-4 h-4 inline mr-1.5" /> Upload Favicon (PNG/ICO)
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                e.target.files?.[0] &&
                void uploadBrand('favicon', 'favicon', 'Favicon Browser', e.target.files[0])
              }
            />
          </label>
        </div>
      </div>

      {/* Supporting Graphics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-black text-sm text-slate-900">Gambar Pendukung Branding</div>
          <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-black">
            <Plus className="w-3.5 h-3.5 inline mr-1" /> Tambah Gambar
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                e.target.files?.[0] &&
                void uploadBrand(
                  `support_${Date.now()}`,
                  'branding',
                  e.target.files[0].name,
                  e.target.files[0]
                )
              }
            />
          </label>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {supportAssets.map((sa) => (
            <div key={sa.id} className="border rounded-xl p-2 bg-slate-50 flex flex-col gap-1.5">
              <img src={sa.fileUrl} alt={sa.name} className="h-20 object-contain" />
              <div className="text-[11px] font-bold truncate">{sa.name}</div>
              <button
                onClick={() => void runnerService.deleteGameAsset(sa.id)}
                className="text-[10px] text-red-600 font-bold text-left"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── 15. ADMIN ACCOUNT ────────────────────────────────────────────────────────
export const AdminAccountPage: React.FC = () => {
  const { adminAccounts } = useRunnerStore();
  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Admin Account &amp; Security</h2>
        <p className="text-xs text-slate-500">
          Daftar akun pengelola dashboard &amp; status koneksi Supabase Authentication.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-black text-slate-800">
          <Shield className="w-4 h-4 text-emerald-600" />
          Mode Autentikasi:{' '}
          {isSupabaseConfigured
            ? 'Supabase Auth + RLS role=admin'
            : 'Local Protected Session (Lengkapi .env untuk produksi)'}
        </div>
        <div className="divide-y divide-slate-100">
          {adminAccounts.map((acc) => (
            <div key={acc.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <div className="font-black text-slate-900">{acc.fullName}</div>
                <div className="text-slate-500">{acc.email}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-black uppercase text-[10px]">
                {acc.adminLevel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
