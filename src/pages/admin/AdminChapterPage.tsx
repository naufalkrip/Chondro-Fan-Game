import React, { useState, useEffect } from 'react';
import { BookOpen, Edit2, Lock, Unlock, Plus } from 'lucide-react';
import { adventureService } from '../../services/adventureService';
import type { ChapterInfo } from '../../types/adventure';

export const AdminChapterPage: React.FC = () => {
  const [chapters, setChapters] = useState<ChapterInfo[]>([]);
  const [editingChapter, setEditingChapter] = useState<ChapterInfo | null>(null);

  useEffect(() => {
    setChapters(adventureService.getChapters());
  }, []);

  const handleToggleLock = (ch: ChapterInfo) => {
    const updated = chapters.map(c => (c.id === ch.id ? { ...c, locked: !c.locked } : c));
    setChapters(updated);
    adventureService.saveChapters(updated);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChapter) return;
    const updated = chapters.map(c => (c.id === editingChapter.id ? editingChapter : c));
    setChapters(updated);
    adventureService.saveChapters(updated);
    setEditingChapter(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <BookOpen className="text-red-500" /> Manajemen Chapter
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Kelola status kunci, judul, syarat bintang, dan pratinjau chapter petualangan.
          </p>
        </div>
      </div>

      {/* Chapters Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {chapters.map(ch => (
          <div
            key={ch.id}
            className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="h-32 relative overflow-hidden bg-slate-900">
                <img
                  src={ch.mapImage}
                  alt={ch.title}
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute top-2 right-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase flex items-center gap-1 ${
                      ch.locked
                        ? 'bg-red-950/80 text-red-300 border border-red-500/50'
                        : 'bg-green-950/80 text-green-300 border border-green-500/50'
                    }`}
                  >
                    {ch.locked ? <Lock size={12} /> : <Unlock size={12} />}
                    {ch.locked ? 'Terkunci' : 'Terbuka'}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-black text-white text-base">{ch.title}: {ch.subtitle}</h3>
                <p className="text-xs text-slate-400 leading-snug">{ch.description}</p>
                <div className="flex items-center justify-between text-xs font-bold text-slate-300 pt-2 border-t border-slate-700">
                  <span>Syarat Bintang: {ch.requiredStars} ⭐</span>
                  <span>Level: {ch.completedLevels}/{ch.totalLevels}</span>
                </div>
              </div>
            </div>

            <div className="p-4 pt-0 flex gap-2">
              <button
                onClick={() => setEditingChapter(ch)}
                className="flex-1 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Edit2 size={13} /> Edit
              </button>
              <button
                onClick={() => handleToggleLock(ch)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  ch.locked
                    ? 'bg-green-700 hover:bg-green-600 text-white'
                    : 'bg-red-700 hover:bg-red-600 text-white'
                }`}
              >
                {ch.locked ? 'Buka Kunci' : 'Kunci Chapter'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingChapter && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-black text-white">Edit Chapter {editingChapter.chapterNumber}</h3>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Subjudul Chapter</label>
                <input
                  type="text"
                  value={editingChapter.subtitle}
                  onChange={e => setEditingChapter({ ...editingChapter, subtitle: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Deskripsi</label>
                <textarea
                  value={editingChapter.description}
                  onChange={e => setEditingChapter({ ...editingChapter, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Minimal Bintang Untuk Membuka</label>
                <input
                  type="number"
                  value={editingChapter.requiredStars}
                  onChange={e => setEditingChapter({ ...editingChapter, requiredStars: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingChapter(null)}
                  className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

