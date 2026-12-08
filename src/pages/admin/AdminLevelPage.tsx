import React, { useState, useEffect } from 'react';
import { Map, Edit2, Star, CheckCircle, Lock } from 'lucide-react';
import { adventureService } from '../../services/adventureService';
import type { LevelInfo } from '../../types/adventure';

export const AdminLevelPage: React.FC = () => {
  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [selectedChapter, setSelectedChapter] = useState('ch1');
  const [editingLevel, setEditingLevel] = useState<LevelInfo | null>(null);

  useEffect(() => {
    setLevels(adventureService.getLevels());
  }, []);

  const filteredLevels = levels.filter(l => l.chapterId === selectedChapter);

  const handleToggleStatus = (level: LevelInfo) => {
    const nextStatus: LevelInfo['status'] =
      level.status === 'locked' ? 'unlocked' : level.status === 'unlocked' ? 'completed' : 'locked';
    const updated = { ...level, status: nextStatus };
    adventureService.saveLevel(updated);
    setLevels(adventureService.getLevels());
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLevel) return;
    adventureService.saveLevel(editingLevel);
    setLevels(adventureService.getLevels());
    setEditingLevel(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Map className="text-red-500" /> Manajemen Level (Total 30 Level)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Kelola jenis kuis, status gembok/selesai, bintang, dan deskripsi tiap level.
          </p>
        </div>

        {/* Chapter Filter */}
        <div className="flex gap-2">
          {['ch1', 'ch2', 'ch3'].map((ch, idx) => (
            <button
              key={ch}
              onClick={() => setSelectedChapter(ch)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                selectedChapter === ch
                  ? 'bg-red-600 text-white font-black'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Chapter {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Jenis Kuis</th>
                <th className="px-4 py-3">Bintang</th>
                <th className="px-4 py-3">High Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {filteredLevels.map(lvl => (
                <tr key={lvl.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3 font-bold text-white">{lvl.levelNumber}</td>
                  <td className="px-4 py-3 font-black text-white">{lvl.title}</td>
                  <td className="px-4 py-3">
                    <span className="capitalize px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[10px] font-bold">
                      {lvl.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-amber-400 flex items-center gap-1">
                    <Star size={13} className="fill-amber-400" /> {lvl.stars} / 3
                  </td>
                  <td className="px-4 py-3 font-bold">{lvl.highScore}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        lvl.status === 'completed'
                          ? 'bg-green-950 text-green-300 border border-green-600/40'
                          : lvl.status === 'unlocked'
                          ? 'bg-amber-950 text-yellow-300 border border-amber-600/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-600/40'
                      }`}
                    >
                      {lvl.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleToggleStatus(lvl)}
                      title="Ubah Status Kunci"
                      className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      Ganti Status
                    </button>
                    <button
                      onClick={() => setEditingLevel(lvl)}
                      className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Level Modal */}
      {editingLevel && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-black text-white">Edit {editingLevel.title}</h3>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Deskripsi Level</label>
                <textarea
                  value={editingLevel.description}
                  onChange={e => setEditingLevel({ ...editingLevel, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Jenis Kuis</label>
                <select
                  value={editingLevel.type}
                  onChange={e => setEditingLevel({ ...editingLevel, type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                >
                  <option value="member">Tebak Anggota</option>
                  <option value="song">Tebak Lagu</option>
                  <option value="formation">Tebak Formasi</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-300">Bintang (0-3)</label>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    value={editingLevel.stars}
                    onChange={e => setEditingLevel({ ...editingLevel, stars: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">High Score</label>
                  <input
                    type="number"
                    value={editingLevel.highScore}
                    onChange={e => setEditingLevel({ ...editingLevel, highScore: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLevel(null)}
                  className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

