import React, { useState, useEffect } from 'react';
import { HelpCircle, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import { adventureService } from '../../services/adventureService';
import type { QuizQuestion, QuizType } from '../../types/adventure';

export const AdminQuestionBankPage: React.FC = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [filterType, setFilterType] = useState<'all' | QuizType>('all');
  const [editingQ, setEditingQ] = useState<QuizQuestion | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    setQuestions(adventureService.getQuestions());
  }, []);

  const filtered = filterType === 'all' ? questions : questions.filter(q => q.type === filterType);

  const handleOpenNew = () => {
    setIsNew(true);
    setEditingQ({
      id: `q_custom_${Date.now()}`,
      type: 'member',
      levelId: 'lv1',
      prompt: '',
      subtitle: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
      points: 100,
      xp: 20,
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Yakin ingin menghapus soal ini?')) {
      const updated = questions.filter(q => q.id !== id);
      setQuestions(updated);
      adventureService.saveQuestions(updated);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQ || !editingQ.prompt.trim() || !editingQ.correctAnswer.trim()) {
      alert('Harap lengkapi pertanyaan dan jawaban benar!');
      return;
    }

    let updated: QuizQuestion[];
    if (isNew) {
      updated = [editingQ, ...questions];
    } else {
      updated = questions.map(q => (q.id === editingQ.id ? editingQ : q));
    }

    setQuestions(updated);
    adventureService.saveQuestions(updated);
    setEditingQ(null);
    setIsNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <HelpCircle className="text-red-500" /> Bank Soal Kuis ({questions.length} Soal)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Kelola pertanyaan Tebak Anggota, Tebak Lagu, dan Tebak Formasi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter */}
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as any)}
            className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
          >
            <option value="all">Semua Jenis</option>
            <option value="member">Tebak Anggota</option>
            <option value="song">Tebak Lagu</option>
            <option value="formation">Tebak Formasi</option>
          </select>

          <button
            onClick={handleOpenNew}
            className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Plus size={15} /> Tambah Soal
          </button>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Pertanyaan</th>
                <th className="px-4 py-3">Jawaban Benar</th>
                <th className="px-4 py-3">Pilihan Opsi</th>
                <th className="px-4 py-3">Poin</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {filtered.map(q => (
                <tr key={q.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className="capitalize px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[10px] font-bold">
                      {q.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-white max-w-xs truncate">
                    {q.prompt}
                  </td>
                  <td className="px-4 py-3 text-green-400 font-bold flex items-center gap-1">
                    <CheckCircle2 size={13} /> {q.correctAnswer}
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {q.options?.join(', ')}
                  </td>
                  <td className="px-4 py-3 font-bold text-amber-400">{q.points} pts</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => {
                        setIsNew(false);
                        setEditingQ(q);
                      }}
                      className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="px-2 py-1 bg-red-700 hover:bg-red-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Soal */}
      {editingQ && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-white">
              {isNew ? 'Tambah Soal Baru' : 'Edit Soal'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Jenis Soal</label>
                <select
                  value={editingQ.type}
                  onChange={e => setEditingQ({ ...editingQ, type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                >
                  <option value="member">Tebak Anggota</option>
                  <option value="song">Tebak Lagu</option>
                  <option value="formation">Tebak Formasi</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300">Pertanyaan</label>
                <textarea
                  value={editingQ.prompt}
                  onChange={e => setEditingQ({ ...editingQ, prompt: e.target.value })}
                  rows={2}
                  placeholder="Masukkan kalimat pertanyaan..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300">Subjudul / Clue</label>
                <input
                  type="text"
                  value={editingQ.subtitle || ''}
                  onChange={e => setEditingQ({ ...editingQ, subtitle: e.target.value })}
                  placeholder="Contoh: Divisi Brass — Seksi Trumpet"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">4 Pilihan Jawaban</label>
                {editingQ.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-slate-900 text-slate-400 flex items-center justify-center font-bold text-xs">
                      {['A', 'B', 'C', 'D'][idx]}
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={e => {
                        const newOpts = [...editingQ.options];
                        newOpts[idx] = e.target.value;
                        setEditingQ({ ...editingQ, options: newOpts });
                      }}
                      placeholder={`Pilihan ${['A', 'B', 'C', 'D'][idx]}`}
                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300">Jawaban Benar</label>
                <input
                  type="text"
                  value={editingQ.correctAnswer}
                  onChange={e => setEditingQ({ ...editingQ, correctAnswer: e.target.value })}
                  placeholder="Teks harus sama persis dengan salah satu opsi"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-green-400 font-bold focus:outline-none focus:border-green-500 mt-1"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingQ(null)}
                  className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold"
                >
                  Simpan Soal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

