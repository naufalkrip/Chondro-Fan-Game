import React, { useState, useEffect } from 'react';
import { Question } from '../../types/game';
import { questionService } from '../../services/questionService';
import { DataTable } from '../../components/admin/DataTable';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { Toast } from '../../components/common/Toast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Play, Edit2, Trash2, Save, Music } from 'lucide-react';
import { audioEngine } from '../../services/audioService';

export const AdminSongPage: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [questionText, setQuestionText] = useState<string>('');
  const [artist, setArtist] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [optA, setOptA] = useState<string>('');
  const [optB, setOptB] = useState<string>('');
  const [optC, setOptC] = useState<string>('');
  const [optD, setOptD] = useState<string>('');
  const [correctAnswer, setCorrectAnswer] = useState<string>('');
  const [points, setPoints] = useState<number>(100);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [timeLimit, setTimeLimit] = useState<number>(20);
  const [clue, setClue] = useState<string>('');

  const loadData = async () => {
    const all = await questionService.getQuestions();
    setQuestions(all.filter(q => q.type === 'song'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setQuestionText('Apakah judul lagu mars/cadence khas MB Chondro ini?');
    setArtist('MB Chondro Ensemble');
    setAudioUrl('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=brass-fanfare-112542.mp3');
    setOptA('Mars MB Chondro');
    setOptB('Gema Brass March');
    setOptC('Semangat Wonopringgo');
    setOptD('Chondro Cadence 01');
    setCorrectAnswer('Mars MB Chondro');
    setPoints(100);
    setDifficulty('easy');
    setTimeLimit(20);
    setClue('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    setQuestionText(q.question);
    setArtist(q.artist || '');
    setAudioUrl(q.media || '');
    setOptA(q.options?.[0] || '');
    setOptB(q.options?.[1] || '');
    setOptC(q.options?.[2] || '');
    setOptD(q.options?.[3] || '');
    setCorrectAnswer(q.correctAnswer);
    setPoints(q.points);
    setDifficulty(q.difficulty);
    setTimeLimit(q.timeLimit);
    setClue(q.clue || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      type: 'song' as const,
      question: questionText,
      artist,
      media: audioUrl,
      options: [optA, optB, optC, optD],
      correctAnswer,
      points,
      difficulty,
      timeLimit,
      clue,
      active: true
    };

    if (editingQuestion) {
      await questionService.updateQuestion(editingQuestion.id, payload);
      setToastMessage('Soal lagu berhasil diperbarui!');
    } else {
      await questionService.addQuestion(payload);
      setToastMessage('Soal lagu baru berhasil ditambahkan!');
    }

    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    if (deleteId) {
      await questionService.deleteQuestion(deleteId);
      setToastMessage('Soal lagu telah dihapus.');
      setDeleteId(null);
      loadData();
    }
  };

  const columns = [
    {
      header: 'SOAL & ARTIST',
      accessor: (q: Question) => (
        <div className="space-y-1">
          <span className="font-bold text-white text-sm block">{q.question}</span>
          <span className="text-xs text-chondro-red font-semibold">{q.artist || 'Ensemble'}</span>
        </div>
      )
    },
    {
      header: 'JAWABAN BENAR',
      accessor: (q: Question) => (
        <span className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-bold">
          {q.correctAnswer}
        </span>
      )
    },
    {
      header: 'POIN & DIFFICULTY',
      accessor: (q: Question) => (
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-chondro-gold/20 text-chondro-gold border border-chondro-gold/30 rounded-lg text-xs font-bold">
            {q.points} PTS
          </span>
          <span className="px-2 py-0.5 bg-white/10 text-slate-300 rounded text-[10px] uppercase font-bold">
            {q.difficulty}
          </span>
        </div>
      )
    },
    {
      header: 'PREVIEW AUDIO',
      accessor: (q: Question) => (
        <button
          onClick={() => {
            if (q.media) audioEngine.playSongAudio(q.media, 0, 8);
          }}
          className="p-2 bg-chondro-surface hover:bg-chondro-card border border-white/10 text-chondro-red rounded-xl flex items-center gap-1.5 text-xs font-bold"
        >
          <Play size={14} />
          <span>Putar</span>
        </button>
      )
    },
    {
      header: 'AKSI',
      accessor: (q: Question) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(q)}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => setDeleteId(q.id)}
            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 p-6">
      <DataTable
        data={questions}
        columns={columns}
        searchPlaceholder="Cari soal lagu..."
        searchFilter={(q, query) =>
          q.question.toLowerCase().includes(query.toLowerCase()) ||
          q.correctAnswer.toLowerCase().includes(query.toLowerCase())
        }
        onAdd={handleOpenAdd}
        addLabel="+ TAMBAH SOAL LAGU"
      />

      {/* Add / Edit Question Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingQuestion ? 'EDIT SOAL TEBAK LAGU' : 'TAMBAH SOAL TEBAK LAGU'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="TEKS PERTANYAAN"
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="NAMA ARTIST / PENAMPIL"
              value={artist}
              onChange={e => setArtist(e.target.value)}
              required
            />
            <Input
              label="URL AUDIO SAMPLE (MP3)"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              icon={<Music size={16} />}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="PILIHAN A" value={optA} onChange={e => setOptA(e.target.value)} required />
            <Input label="PILIHAN B" value={optB} onChange={e => setOptB(e.target.value)} required />
            <Input label="PILIHAN C" value={optC} onChange={e => setOptC(e.target.value)} required />
            <Input label="PILIHAN D" value={optD} onChange={e => setOptD(e.target.value)} required />
          </div>

          <Select
            label="JAWABAN YANG BENAR"
            value={correctAnswer}
            onChange={e => setCorrectAnswer(e.target.value)}
            options={[
              { value: optA, label: `Pilihan A: ${optA || '-'}` },
              { value: optB, label: `Pilihan B: ${optB || '-'}` },
              { value: optC, label: `Pilihan C: ${optC || '-'}` },
              { value: optD, label: `Pilihan D: ${optD || '-'}` }
            ]}
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="POIN"
              type="number"
              value={points}
              onChange={e => setPoints(Number(e.target.value))}
            />
            <Select
              label="DIFFICULTY"
              value={difficulty}
              onChange={e => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' }
              ]}
            />
            <Input
              label="TIMER (DETIK)"
              type="number"
              value={timeLimit}
              onChange={e => setTimeLimit(Number(e.target.value))}
            />
          </div>

          <Input
            label="CLUE / PETUNJUK (OPSIONAL)"
            value={clue}
            onChange={e => setClue(e.target.value)}
            placeholder="Petunjuk untuk pemain..."
          />

          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" variant="gold" icon={<Save size={18} />} className="flex-1">
              Simpan Soal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Hapus Soal Lagu?"
        message="Apakah Anda yakin ingin menghapus soal lagu ini secara permanen?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
};
