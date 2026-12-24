import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Film,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SpriteAnimationPreview } from '../../components/game/SpriteAnimationPreview';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import {
  inferSpriteDefaults,
  readImageDimensions,
  validateCharacterCompleteness,
  validateSpriteAnimationConfig,
} from '../../services/spriteValidation';
import { uploadAssetFile } from '../../services/storageUploadService';
import {
  ALL_ANIMATIONS,
  REQUIRED_ANIMATIONS,
  type AnimationKey,
  type RunnerCharacter,
  type SpriteAnimationConfig,
} from '../../types/runner';

function createEmptyCharacter(): RunnerCharacter {
  const id = `char-${Date.now()}`;
  return {
    id,
    slug: `karakter_${Date.now()}`,
    name: '',
    description: '',
    previewImagePath: '',
    previewImageUrl: '',
    speedBonus: 1,
    jumpBonus: 1,
    coinMultiplier: 1,
    magnetDurationBonus: 0,
    skillName: 'Skill Khusus',
    skillDescription: '',
    price: 0,
    unlockRequirement: 'free',
    unlockValue: 0,
    isDefault: false,
    isActive: true,
    sortOrder: 10,
    animations: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const AdminCharacterManagerPage: React.FC = () => {
  const { characters } = useRunnerStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<RunnerCharacter | null>(null);
  const [activeAnimTab, setActiveAnimTab] = useState<AnimationKey>('idle');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = characters.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleUploadPreview = async (file: File) => {
    if (!editing) return;
    setUploadingKey('preview');
    setFormErrors([]);
    try {
      await readImageDimensions(file);
      const uploaded = await uploadAssetFile('sprites', file, editing.slug || 'char');
      setEditing({
        ...editing,
        previewImagePath: uploaded.filePath,
        previewImageUrl: uploaded.fileUrl,
      });
    } catch (err) {
      setFormErrors([err instanceof Error ? err.message : 'Gagal mengupload gambar preview.']);
    } finally {
      setUploadingKey(null);
    }
  };

  const handleUploadSpriteSheet = async (animKey: AnimationKey, file: File) => {
    if (!editing) return;
    setUploadingKey(animKey);
    setFormErrors([]);
    try {
      const dims = await readImageDimensions(file);
      const uploaded = await uploadAssetFile('sprites', file, editing.slug || 'char');
      const inferred = inferSpriteDefaults(dims.width, dims.height, animKey);

      const nextAnim: SpriteAnimationConfig = {
        id: `${editing.id}_${animKey}`,
        characterId: editing.id,
        animationKey: animKey,
        isRequired: REQUIRED_ANIMATIONS.includes(animKey),
        filePath: uploaded.filePath,
        fileUrl: uploaded.fileUrl,
        imageWidth: dims.width,
        imageHeight: dims.height,
        frameWidth: inferred.frameWidth,
        frameHeight: inferred.frameHeight,
        totalFrames: inferred.totalFrames,
        rows: inferred.rows,
        columns: inferred.columns,
        startFrame: inferred.startFrame,
        endFrame: inferred.endFrame,
        fps: inferred.fps,
        loop: inferred.loop,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      };

      setEditing({
        ...editing,
        animations: {
          ...editing.animations,
          [animKey]: nextAnim,
        },
      });
      setActiveAnimTab(animKey);
    } catch (err) {
      setFormErrors([err instanceof Error ? err.message : 'Gagal membaca sprite sheet.']);
    } finally {
      setUploadingKey(null);
    }
  };

  const updateAnimField = <K extends keyof SpriteAnimationConfig>(
    animKey: AnimationKey,
    field: K,
    val: SpriteAnimationConfig[K]
  ) => {
    if (!editing) return;
    const curr = editing.animations[animKey];
    if (!curr) return;
    setEditing({
      ...editing,
      animations: {
        ...editing.animations,
        [animKey]: { ...curr, [field]: val },
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const errs: string[] = [];
    if (!editing.name.trim()) errs.push('Nama karakter wajib diisi.');
    if (!editing.previewImageUrl) errs.push('Gambar preview karakter wajib diupload.');

    const spriteCheck = validateCharacterCompleteness(editing.animations);
    if (!spriteCheck.valid) {
      errs.push(...spriteCheck.errors);
    }

    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const cleanSlug =
        editing.slug.trim() || editing.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
      await runnerService.saveCharacter({ ...editing, slug: cleanSlug });
      setEditing(null);
      setFormErrors([]);
    } catch (err) {
      setFormErrors([err instanceof Error ? err.message : 'Gagal menyimpan karakter.']);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (char: RunnerCharacter) => {
    if (!window.confirm(`Hapus karakter "${char.name}" beserta seluruh sprite animasinya?`)) return;
    try {
      await runnerService.deleteCharacter(char.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus.');
    }
  };

  const currentTabAnim = editing?.animations[activeAnimTab];
  const currentTabValidation = editing
    ? validateSpriteAnimationConfig(currentTabAnim, activeAnimTab)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-black text-xl text-slate-900">Character Management</h2>
          <p className="text-xs text-slate-500 font-medium">
            Kelola karakter runner & minimal 4 sprite sheet wajib (Idle, Run, Jump, Slide).
          </p>
        </div>

        <button
          onClick={() => {
            setEditing(createEmptyCharacter());
            setActiveAnimTab('idle');
            setFormErrors([]);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Character
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau slug karakter..."
          className="w-full pl-10 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-black uppercase">
            <tr>
              <th className="p-3.5">Karakter</th>
              <th className="p-3.5">Atribut & Harga</th>
              <th className="p-3.5">Kelengkapan 4 Sprite Wajib</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((char) => {
              const spriteCheck = validateCharacterCompleteness(char.animations);
              return (
                <tr key={char.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={char.previewImageUrl}
                        alt={char.name}
                        className="w-11 h-11 rounded-xl bg-sky-50 border border-slate-200 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-black text-slate-900 text-sm">{char.name}</div>
                        <div className="text-[11px] text-slate-500">{char.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700">
                    <div>
                      Speed {Math.round(char.speedBonus * 100)}% • Jump{' '}
                      {Math.round(char.jumpBonus * 100)}%
                    </div>
                    <div className="text-[11px] text-amber-700 font-bold">
                      {char.price === 0 ? 'Gratis (Default)' : `${char.price} Koin`}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {REQUIRED_ANIMATIONS.map((key) => {
                        const ok = Boolean(char.animations[key]?.fileUrl);
                        return (
                          <span
                            key={key}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              ok
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {key}
                          </span>
                        );
                      })}
                    </div>
                    {!spriteCheck.valid && (
                      <span className="text-[10px] text-red-600 font-bold mt-1 block">
                        Belum lengkap
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        char.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {char.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setEditing(structuredClone(char));
                        setActiveAnimTab('idle');
                        setFormErrors([]);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold border border-sky-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    {!char.isDefault && (
                      <button
                        onClick={() => handleDelete(char)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Character Modal (Metadata + 4 Required & 2 Optional Sprite Sheets + Live Preview) */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92dvh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-display font-black text-lg text-slate-900">
                  {editing.name ? `Edit Karakter: ${editing.name}` : 'Tambah Karakter Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Upload gambar preview & 4 sprite sheet terpisah wajib (PNG transparan).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-full hover:bg-slate-200 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {formErrors.length > 0 && (
                <div className="bg-red-50 border border-red-300 rounded-2xl p-3.5 text-xs text-red-800 space-y-1">
                  <div className="font-black flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-600" /> Validasi Gagal:
                  </div>
                  {formErrors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}

              {/* Section 1: Character Info & Preview Image */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2">
                  <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center">
                    {editing.previewImageUrl ? (
                      <img
                        src={editing.previewImageUrl}
                        alt="Preview"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400 text-center px-2">
                        Belum ada preview
                      </span>
                    )}
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingKey === 'preview' ? 'Mengupload...' : 'Upload Preview'}
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadPreview(f);
                      }}
                    />
                  </label>
                </div>

                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Nama Karakter *
                    </label>
                    <input
                      type="text"
                      required
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Slug Unik
                    </label>
                    <input
                      type="text"
                      value={editing.slug}
                      onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Deskripsi
                    </label>
                    <input
                      type="text"
                      value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Skill Nama & Deskripsi
                    </label>
                    <input
                      type="text"
                      value={editing.skillName}
                      onChange={(e) => setEditing({ ...editing, skillName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Harga (Koin)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.price}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Speed Mult</label>
                      <input
                        type="number"
                        step="0.05"
                        value={editing.speedBonus}
                        onChange={(e) =>
                          setEditing({ ...editing, speedBonus: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Jump Mult</label>
                      <input
                        type="number"
                        step="0.05"
                        value={editing.jumpBonus}
                        onChange={(e) =>
                          setEditing({ ...editing, jumpBonus: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Coin Mult</label>
                      <input
                        type="number"
                        step="0.05"
                        value={editing.coinMultiplier}
                        onChange={(e) =>
                          setEditing({ ...editing, coinMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editing.isActive}
                        onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                        className="accent-emerald-600"
                      />
                      Aktifkan di Character Selection
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editing.isDefault}
                        onChange={(e) => setEditing({ ...editing, isDefault: e.target.checked })}
                        className="accent-amber-500"
                      />
                      Jadikan Default
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 2: 4 Required + 2 Optional Sprite Sheets Upload & Per-File Config */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display font-black text-sm text-slate-900 flex items-center gap-2">
                    <Film className="w-4 h-4 text-amber-600" /> Konfigurasi 4 Sprite Sheet Wajib + 2 Opsional
                  </h4>
                </div>

                {/* Tabs for each animation */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {ALL_ANIMATIONS.map((key) => {
                    const isReq = REQUIRED_ANIMATIONS.includes(key);
                    const hasFile = Boolean(editing.animations[key]?.fileUrl);
                    const res = validateSpriteAnimationConfig(editing.animations[key], key);

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveAnimTab(key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase border flex items-center gap-1.5 transition-all ${
                          activeAnimTab === key
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        <span>{key}</span>
                        {isReq && <span className="text-red-400">*</span>}
                        {hasFile && res.valid && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Sprite Sheet Config Panel */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  {/* Live Canvas Preview */}
                  <div className="md:col-span-4 flex flex-col items-center gap-3">
                    <SpriteAnimationPreview
                      config={currentTabAnim}
                      canvasSize={160}
                      showControls={true}
                      onFpsChange={(fps) => updateAnimField(activeAnimTab, 'fps', fps)}
                    />

                    <label className="w-full cursor-pointer py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs text-center flex items-center justify-center gap-1.5 shadow-sm">
                      <Upload className="w-4 h-4" />
                      {uploadingKey === activeAnimTab
                        ? 'Mengupload...'
                        : `Upload ${activeAnimTab.toUpperCase()} PNG`}
                      <input
                        type="file"
                        accept="image/png,image/webp,image/jpeg"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleUploadSpriteSheet(activeAnimTab, f);
                        }}
                      />
                    </label>
                  </div>

                  {/* Sprite Metadata Fields */}
                  <div className="md:col-span-8 space-y-3">
                    {!currentTabAnim ? (
                      <div className="h-full flex items-center justify-center text-center p-6 border-2 border-dashed border-slate-300 rounded-2xl text-xs font-bold text-slate-500">
                        Upload file sprite sheet {activeAnimTab.toUpperCase()} (PNG multi-frame) untuk
                        mengatur frame width, height, grid, dan FPS.
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-white px-3 py-2 rounded-xl border border-slate-200">
                          <span className="font-bold text-slate-600">
                            Dimensi File:{' '}
                            <strong className="text-slate-900">
                              {currentTabAnim.imageWidth} × {currentTabAnim.imageHeight} px
                            </strong>
                          </span>
                          <span className="font-bold text-slate-600">
                            Status:{' '}
                            {currentTabValidation?.valid ? (
                              <span className="text-emerald-600 font-black">Valid</span>
                            ) : (
                              <span className="text-red-600 font-black">Perlu Perbaikan</span>
                            )}
                          </span>
                        </div>

                        {currentTabValidation && !currentTabValidation.valid && (
                          <div className="bg-red-100 border border-red-300 text-red-800 px-3 py-2 rounded-xl text-[11px] font-bold">
                            {currentTabValidation.errors.join(' ')}
                          </div>
                        )}

                        {currentTabValidation && currentTabValidation.warnings.length > 0 && (
                          <div className="bg-amber-100 border border-amber-300 text-amber-900 px-3 py-2 rounded-xl text-[11px] font-bold">
                            {currentTabValidation.warnings.join(' ')}
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Frame Width
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={currentTabAnim.frameWidth}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'frameWidth', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Frame Height
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={currentTabAnim.frameHeight}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'frameHeight', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Columns
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={currentTabAnim.columns}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'columns', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">Rows</label>
                            <input
                              type="number"
                              min={1}
                              value={currentTabAnim.rows}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'rows', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Total Frames
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={currentTabAnim.totalFrames}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'totalFrames', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Start Frame
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={currentTabAnim.startFrame}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'startFrame', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              End Frame
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={currentTabAnim.endFrame}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'endFrame', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">FPS</label>
                            <input
                              type="number"
                              min={1}
                              max={60}
                              value={currentTabAnim.fps}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'fps', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">Scale</label>
                            <input
                              type="number"
                              step="0.05"
                              value={currentTabAnim.scale}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'scale', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              X Offset
                            </label>
                            <input
                              type="number"
                              value={currentTabAnim.offsetX}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'offsetX', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500">
                              Y Offset
                            </label>
                            <input
                              type="number"
                              value={currentTabAnim.offsetY}
                              onChange={(e) =>
                                updateAnimField(activeAnimTab, 'offsetY', Number(e.target.value))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                            />
                          </div>
                          <div className="flex items-end pb-1.5">
                            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                              <input
                                type="checkbox"
                                checked={currentTabAnim.loop}
                                onChange={(e) =>
                                  updateAnimField(activeAnimTab, 'loop', e.target.checked)
                                }
                                className="accent-amber-500"
                              />
                              Loop
                            </label>
                          </div>
                        </div>

                        {/* Sprite Sheet Raw Strip Preview */}
                        <div className="bg-white p-2 rounded-xl border border-slate-200 overflow-x-auto">
                          <div className="text-[10px] font-bold text-slate-400 mb-1">
                            Sprite Sheet Asli:
                          </div>
                          <img
                            src={currentTabAnim.fileUrl}
                            alt={activeAnimTab}
                            className="h-14 w-auto object-contain"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-sm"
              >
                {saving ? 'Menyimpan...' : 'Simpan Karakter'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
