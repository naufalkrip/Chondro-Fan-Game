import React, { useState } from 'react';
import {
  Users,
  Map,
  ShieldAlert,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Upload,
  CheckCircle2,
  Trophy,
  Image as ImageIcon,
} from 'lucide-react';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import { uploadAssetFile } from '../../services/storageUploadService';
import type {
  BackgroundLayer,
  DifficultyLevel,
  GameItemConfig,
  ObstacleEntityConfig,
  ObstacleType,
  StageConfig,
  StageTheme,
} from '../../types/runner';

// ─── 1. DASHBOARD OVERVIEW ────────────────────────────────────────────────────
export const AdminDashboardOverview: React.FC = () => {
  const { characters, stages, obstacles, items, players, leaderboard, logoUrl } = useRunnerStore();

  const stats = [
    {
      label: 'Karakter Aktif',
      value: characters.filter((c) => c.isActive).length,
      sub: `dari ${characters.length} terdaftar`,
      icon: Users,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Total Pemain',
      value: players.length,
      sub: `${leaderboard.length} entri leaderboard`,
      icon: Trophy,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Stage Aktif',
      value: stages.filter((s) => s.isActive).length,
      sub: '5 tema endless runner',
      icon: Map,
      color: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'Rintangan & Item',
      value: `${obstacles.filter((o) => o.isActive).length} / ${items.filter((i) => i.isActive).length}`,
      sub: 'Aktif di gameplay Phaser',
      icon: Sparkles,
      color: 'bg-purple-100 text-purple-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Dashboard Overview</h2>
        <p className="text-xs text-slate-500">
          Ringkasan konten game, karakter, stage, dan performa pemain Chondro Adventure.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.label}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3.5"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${st.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500">{st.label}</div>
                <div className="font-display font-black text-2xl text-slate-900">{st.value}</div>
                <div className="text-[11px] font-semibold text-slate-400">{st.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-black text-sm text-slate-900 mb-3">
            Status Identitas Branding
          </h3>
          {logoUrl ? (
            <div className="flex items-center gap-4">
              <img src={logoUrl} alt="Logo" className="h-16 object-contain" />
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Logo resmi aktif di halaman utama.
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              Logo resmi belum diupload. Silakan buka menu <strong>Branding &amp; Assets</strong>{' '}
              untuk mengupload logo resmi CHONDRO ADVENTURE.
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-black text-sm text-slate-900 mb-3">
            Top 3 Skor Tertinggi
          </h3>
          <div className="space-y-2">
            {leaderboard.slice(0, 3).map((e, idx) => (
              <div
                key={e.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <span className="font-black text-slate-800">
                  #{idx + 1} {e.displayName} ({e.characterName})
                </span>
                <span className="font-black text-amber-600">{e.score.toLocaleString('id-ID')} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 4. BACKGROUND MANAGEMENT ─────────────────────────────────────────────────
export const AdminBackgroundPage: React.FC = () => {
  const { backgrounds, stages } = useRunnerStore();
  const [draft, setDraft] = useState<BackgroundLayer | null>(null);

  const handleUpload = async (file: File) => {
    if (!draft) return;
    const up = await uploadAssetFile('backgrounds', file);
    setDraft({ ...draft, filePath: up.filePath, fileUrl: up.fileUrl });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Background Management</h2>
          <p className="text-xs text-slate-500">
            Atur layer parallax scrolling, skala, posisi Y, dan stage masing-masing background.
          </p>
        </div>
        <button
          onClick={() =>
            setDraft({
              id: `bg-${Date.now()}`,
              stageId: stages[0]?.id || '',
              name: '',
              layerOrder: 1,
              filePath: '',
              fileUrl: '',
              parallaxSpeed: 0.3,
              scale: 1,
              posY: 0,
              isActive: true,
            })
          }
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tambah Background
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {backgrounds.map((bg) => (
          <div key={bg.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <div className="h-28 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
              {bg.fileUrl ? (
                <img src={bg.fileUrl} alt={bg.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <ImageIcon className="w-4 h-4" /> Procedural Theme Default
                </span>
              )}
            </div>
            <div className="font-black text-sm text-slate-900">{bg.name}</div>
            <div className="text-[11px] font-semibold text-slate-500">
              Layer {bg.layerOrder} • Parallax {bg.parallaxSpeed}x • Stage:{' '}
              {stages.find((s) => s.id === bg.stageId)?.name || 'Global'}
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  bg.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {bg.isActive ? 'Aktif' : 'Nonaktif'}
              </span>
              <div className="space-x-1.5">
                <button
                  onClick={() => setDraft({ ...bg })}
                  className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Hapus background "${bg.name}"?`)) {
                      void runnerService.deleteBackground(bg.id);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full space-y-3 shadow-2xl">
            <h3 className="font-display font-black text-lg">Konfigurasi Background</h3>
            <input
              type="text"
              placeholder="Nama Layer Background"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            />
            <select
              value={draft.stageId}
              onChange={(e) => setDraft({ ...draft, stageId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              <option value="">Global (Semua Stage)</option>
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500">Layer Order</label>
                <input
                  type="number"
                  value={draft.layerOrder}
                  onChange={(e) => setDraft({ ...draft, layerOrder: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Parallax</label>
                <input
                  type="number"
                  step="0.05"
                  value={draft.parallaxSpeed}
                  onChange={(e) => setDraft({ ...draft, parallaxSpeed: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Scale</label>
                <input
                  type="number"
                  step="0.1"
                  value={draft.scale}
                  onChange={(e) => setDraft({ ...draft, scale: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
              </div>
            </div>
            <label className="block cursor-pointer py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold text-center">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" />
              {draft.fileUrl ? 'Ganti Gambar Background' : 'Upload Gambar Background'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])}
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
              />
              Aktif
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveBackground(draft);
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

// ─── 5. OBSTACLE MANAGEMENT ───────────────────────────────────────────────────
export const AdminObstaclePage: React.FC = () => {
  const { obstacles } = useRunnerStore();
  const [draft, setDraft] = useState<ObstacleEntityConfig | null>(null);

  const handleUpload = async (file: File) => {
    if (!draft) return;
    const up = await uploadAssetFile('obstacles', file);
    setDraft({ ...draft, filePath: up.filePath, fileUrl: up.fileUrl });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Obstacle Management</h2>
          <p className="text-xs text-slate-500">
            Kelola rintangan (batu, kayu, lubang, kotak, musuh, terbang, rendah) & collision box.
          </p>
        </div>
        <button
          onClick={() =>
            setDraft({
              id: `obs-${Date.now()}`,
              name: '',
              obstacleType: 'batu',
              width: 64,
              height: 64,
              hitboxWidth: 48,
              hitboxHeight: 50,
              hitboxOffsetX: 0,
              hitboxOffsetY: 0,
              speedMultiplier: 1,
              difficulty: 'normal',
              spawnProbability: 0.2,
              spawnYOffset: 0,
              requiresSlide: false,
              isActive: true,
            })
          }
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tambah Obstacle
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 font-black uppercase text-slate-600">
            <tr>
              <th className="p-3.5">Nama Rintangan</th>
              <th className="p-3.5">Tipe</th>
              <th className="p-3.5">Ukuran / Hitbox</th>
              <th className="p-3.5">Probabilitas</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {obstacles.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5 font-black text-slate-900">
                  <div className="flex items-center gap-2">
                    {o.fileUrl ? (
                      <img src={o.fileUrl} alt={o.name} className="w-8 h-8 object-contain rounded" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-red-500" />
                    )}
                    <span>{o.name}</span>
                  </div>
                </td>
                <td className="p-3.5 uppercase font-bold text-slate-600">{o.obstacleType}</td>
                <td className="p-3.5 font-semibold text-slate-600">
                  {o.width}×{o.height} (HB {o.hitboxWidth}×{o.hitboxHeight})
                </td>
                <td className="p-3.5 font-bold">{Math.round(o.spawnProbability * 100)}%</td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      o.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {o.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    onClick={() => setDraft({ ...o })}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 font-bold"
                  >
                    <Edit3 className="w-3.5 h-3.5 inline" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus rintangan "${o.name}"?`)) {
                        void runnerService.deleteObstacle(o.id);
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
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full space-y-3 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <h3 className="font-display font-black text-lg">Form Obstacle</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Nama Obstacle"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
              <select
                value={draft.obstacleType}
                onChange={(e) =>
                  setDraft({ ...draft, obstacleType: e.target.value as ObstacleType })
                }
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {(['batu', 'kayu', 'lubang', 'kotak', 'musuh', 'terbang', 'rendah'] as ObstacleType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t.toUpperCase()}
                    </option>
                  )
                )}
              </select>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Width / Height</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={draft.width}
                    onChange={(e) => setDraft({ ...draft, width: Number(e.target.value) })}
                    className="w-1/2 px-2 py-1.5 rounded-lg border text-xs font-bold"
                  />
                  <input
                    type="number"
                    value={draft.height}
                    onChange={(e) => setDraft({ ...draft, height: Number(e.target.value) })}
                    className="w-1/2 px-2 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Hitbox W / H</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={draft.hitboxWidth}
                    onChange={(e) => setDraft({ ...draft, hitboxWidth: Number(e.target.value) })}
                    className="w-1/2 px-2 py-1.5 rounded-lg border text-xs font-bold"
                  />
                  <input
                    type="number"
                    value={draft.hitboxHeight}
                    onChange={(e) => setDraft({ ...draft, hitboxHeight: Number(e.target.value) })}
                    className="w-1/2 px-2 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Spawn Prob (0-1)</label>
                <input
                  type="number"
                  step="0.05"
                  value={draft.spawnProbability}
                  onChange={(e) =>
                    setDraft({ ...draft, spawnProbability: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Y Offset (minus = atas)</label>
                <input
                  type="number"
                  value={draft.spawnYOffset}
                  onChange={(e) => setDraft({ ...draft, spawnYOffset: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
            </div>

            <label className="block cursor-pointer py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold text-center">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" />
              {draft.fileUrl ? 'Ganti Gambar Obstacle' : 'Upload Gambar Obstacle (Opsional)'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])}
              />
            </label>

            <div className="flex gap-4 text-xs font-bold">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={draft.requiresSlide}
                  onChange={(e) => setDraft({ ...draft, requiresSlide: e.target.checked })}
                />
                Wajib Slide
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                />
                Aktif
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveObstacle(draft);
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

// ─── 6. ITEM MANAGEMENT ───────────────────────────────────────────────────────
export const AdminItemPage: React.FC = () => {
  const { items } = useRunnerStore();
  const [draft, setDraft] = useState<GameItemConfig | null>(null);

  const handleUpload = async (file: File) => {
    if (!draft) return;
    const up = await uploadAssetFile('items', file);
    setDraft({ ...draft, filePath: up.filePath, fileUrl: up.fileUrl });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">Item &amp; Power-Up</h2>
        <p className="text-xs text-slate-500">
          Kelola Coin, Magnet, Shield, Double Coin, dan Speed Boost beserta durasi efeknya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                {item.itemKey}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {item.isActive ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <div className="font-black text-base text-slate-900">{item.name}</div>
            <p className="text-xs text-slate-500">{item.description}</p>
            <div className="text-xs font-bold text-slate-700 pt-1">
              Durasi: {item.durationSeconds}s • Nilai: {item.value} • Peluang:{' '}
              {Math.round(item.spawnProbability * 100)}%
            </div>
            <button
              onClick={() => setDraft({ ...item })}
              className="w-full py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs"
            >
              Edit Item
            </button>
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-md w-full space-y-3 shadow-2xl">
            <h3 className="font-display font-black text-lg">Edit Item: {draft.name}</h3>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
            />
            <textarea
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
              rows={2}
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500">Durasi (s)</label>
                <input
                  type="number"
                  value={draft.durationSeconds}
                  onChange={(e) =>
                    setDraft({ ...draft, durationSeconds: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Nilai</label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.value}
                  onChange={(e) => setDraft({ ...draft, value: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Peluang</label>
                <input
                  type="number"
                  step="0.02"
                  value={draft.spawnProbability}
                  onChange={(e) =>
                    setDraft({ ...draft, spawnProbability: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
            </div>
            <label className="block cursor-pointer py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold text-center">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" /> Upload Ikon Item
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])}
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
              />
              Aktif
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveItem(draft);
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

// ─── 7. LEVEL & STAGE MANAGEMENT ──────────────────────────────────────────────
export const AdminStagePage: React.FC = () => {
  const { stages } = useRunnerStore();
  const [draft, setDraft] = useState<StageConfig | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">
            Level &amp; Stage Management
          </h2>
          <p className="text-xs text-slate-500">
            Atur tema endless runner (Hutan, Pedesaan, Pegunungan, Kota, Fantasi), kecepatan, spawn, &amp; reward.
          </p>
        </div>
        <button
          onClick={() =>
            setDraft({
              id: `stage-${Date.now()}`,
              slug: `stage_${Date.now()}`,
              name: '',
              theme: 'hutan',
              description: '',
              difficulty: 'normal',
              unlockDistance: 0,
              rewardCoins: 60,
              rewardXp: 100,
              isActive: true,
              sortOrder: stages.length + 1,
              initialSpeed: 360,
              maxSpeed: 820,
              speedIncrement: 0.35,
              targetDurationSeconds: 90,
              obstacleSpawnIntervalMs: 1400,
              coinSpawnIntervalMs: 850,
              powerupSpawnChance: 0.15,
              skyTopColor: '#38bdf8',
              skyBottomColor: '#bae6fd',
              groundColor: '#22c55e',
            })
          }
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Tambah Stage
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stages.map((st) => (
          <div key={st.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-black uppercase">
                {st.theme} • {st.difficulty}
              </span>
              <span className="text-xs font-black text-emerald-700">+{st.rewardCoins} Koin</span>
            </div>
            <h3 className="font-display font-black text-base text-slate-900">{st.name}</h3>
            <p className="text-xs text-slate-500">{st.description}</p>
            <div className="text-[11px] font-semibold text-slate-600">
              Speed: {st.initialSpeed} → {st.maxSpeed} • Unlock: {st.unlockDistance}m
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDraft({ ...st })}
                className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold"
              >
                Edit Stage
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Hapus stage "${st.name}"?`)) {
                    void runnerService.deleteStage(st.id);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-lg w-full space-y-3 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <h3 className="font-display font-black text-lg">Konfigurasi Stage</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Nama Stage"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              />
              <select
                value={draft.theme}
                onChange={(e) => setDraft({ ...draft, theme: e.target.value as StageTheme })}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              >
                {(['hutan', 'pedesaan', 'pegunungan', 'kota', 'fantasi'] as StageTheme[]).map((t) => (
                  <option key={t} value={t}>
                    {t.toUpperCase()}
                  </option>
                ))}
              </select>
              <select
                value={draft.difficulty}
                onChange={(e) =>
                  setDraft({ ...draft, difficulty: e.target.value as DifficultyLevel })
                }
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              >
                {(['easy', 'normal', 'hard', 'expert'] as DifficultyLevel[]).map((d) => (
                  <option key={d} value={d}>
                    {d.toUpperCase()}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Unlock Distance (m)"
                value={draft.unlockDistance}
                onChange={(e) => setDraft({ ...draft, unlockDistance: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              />
              <div>
                <label className="text-[10px] font-bold text-slate-500">Initial Speed</label>
                <input
                  type="number"
                  value={draft.initialSpeed}
                  onChange={(e) => setDraft({ ...draft, initialSpeed: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Max Speed</label>
                <input
                  type="number"
                  value={draft.maxSpeed}
                  onChange={(e) => setDraft({ ...draft, maxSpeed: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Spawn Interval (ms)</label>
                <input
                  type="number"
                  value={draft.obstacleSpawnIntervalMs}
                  onChange={(e) =>
                    setDraft({ ...draft, obstacleSpawnIntervalMs: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">Reward Coins</label>
                <input
                  type="number"
                  value={draft.rewardCoins}
                  onChange={(e) => setDraft({ ...draft, rewardCoins: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-[10px] font-bold text-slate-500">
                Sky Top
                <input
                  type="color"
                  value={draft.skyTopColor}
                  onChange={(e) => setDraft({ ...draft, skyTopColor: e.target.value })}
                  className="block w-full h-8 rounded"
                />
              </label>
              <label className="text-[10px] font-bold text-slate-500">
                Sky Bottom
                <input
                  type="color"
                  value={draft.skyBottomColor}
                  onChange={(e) => setDraft({ ...draft, skyBottomColor: e.target.value })}
                  className="block w-full h-8 rounded"
                />
              </label>
              <label className="text-[10px] font-bold text-slate-500">
                Ground
                <input
                  type="color"
                  value={draft.groundColor}
                  onChange={(e) => setDraft({ ...draft, groundColor: e.target.value })}
                  className="block w-full h-8 rounded"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await runnerService.saveStage(draft);
                  setDraft(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
              >
                Simpan Stage
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
