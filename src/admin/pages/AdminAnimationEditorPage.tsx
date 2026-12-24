import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { SpriteAnimationPreview } from '../../components/game/SpriteAnimationPreview';
import { useRunnerStore } from '../../hooks/useRunnerStore';
import { runnerService } from '../../services/runnerService';
import { validateSpriteAnimationConfig } from '../../services/spriteValidation';
import { ALL_ANIMATIONS, type AnimationKey, type SpriteAnimationConfig } from '../../types/runner';

export const AdminAnimationEditorPage: React.FC = () => {
  const { characters } = useRunnerStore();
  const [selectedCharId, setSelectedCharId] = useState(characters[0]?.id || '');
  const [animKey, setAnimKey] = useState<AnimationKey>('run');
  const [notice, setNotice] = useState('');

  const char = characters.find((c) => c.id === selectedCharId) || characters[0];
  const [draftAnim, setDraftAnim] = useState<SpriteAnimationConfig | undefined>(
    char?.animations[animKey]
  );

  const selectCharacter = (id: string) => {
    setSelectedCharId(id);
    const nextChar = characters.find((c) => c.id === id);
    setDraftAnim(nextChar?.animations[animKey]);
    setNotice('');
  };

  const selectAnimKey = (key: AnimationKey) => {
    setAnimKey(key);
    setDraftAnim(char?.animations[key]);
    setNotice('');
  };

  const handleSave = async () => {
    if (!char || !draftAnim) return;
    const check = validateSpriteAnimationConfig(draftAnim, animKey);
    if (!check.valid) {
      setNotice(check.errors.join(' '));
      return;
    }
    await runnerService.saveCharacter({
      ...char,
      animations: { ...char.animations, [animKey]: draftAnim },
    });
    setNotice(`Animasi "${animKey.toUpperCase()}" untuk ${char.name} berhasil disimpan!`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display font-black text-xl text-slate-900">
          Character Animation Editor
        </h2>
        <p className="text-xs text-slate-500">
          Inspeksi & ubah metadata frame, FPS, offset, dan skala secara presisi dengan preview real-time.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase">Karakter</label>
          <select
            value={char?.id || ''}
            onChange={(e) => selectCharacter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-3 sm:pt-0">
          {ALL_ANIMATIONS.map((k) => (
            <button
              key={k}
              onClick={() => selectAnimKey(k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase border ${
                animKey === k
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {!draftAnim ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-bold text-slate-500">
          Karakter ini belum memiliki sprite sheet untuk animasi "{animKey.toUpperCase()}". Upload
          melalui menu Character Management.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="md:col-span-4 flex flex-col items-center">
            <SpriteAnimationPreview
              config={draftAnim}
              canvasSize={200}
              showControls={true}
              onFpsChange={(fps) => setDraftAnim({ ...draftAnim, fps })}
            />
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['frameWidth', 'Frame Width'],
                  ['frameHeight', 'Frame Height'],
                  ['columns', 'Columns'],
                  ['rows', 'Rows'],
                  ['totalFrames', 'Total Frames'],
                  ['startFrame', 'Start Frame'],
                  ['endFrame', 'End Frame'],
                  ['fps', 'FPS'],
                  ['scale', 'Scale'],
                  ['offsetX', 'Offset X'],
                  ['offsetY', 'Offset Y'],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">{label}</label>
                  <input
                    type="number"
                    step={field === 'scale' ? '0.05' : '1'}
                    value={draftAnim[field]}
                    onChange={(e) =>
                      setDraftAnim({ ...draftAnim, [field]: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              ))}
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draftAnim.loop}
                    onChange={(e) => setDraftAnim({ ...draftAnim, loop: e.target.checked })}
                    className="accent-amber-500"
                  />
                  Loop Animasi
                </label>
              </div>
            </div>

            {notice && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900">
                {notice}
              </div>
            )}

            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black"
            >
              <Save className="w-4 h-4" /> Simpan Pengaturan Animasi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
