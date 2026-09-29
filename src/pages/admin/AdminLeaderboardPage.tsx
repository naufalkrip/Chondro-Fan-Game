import React, { useState, useEffect } from 'react';
import { GameResult } from '../../types/game';
import { leaderboardService } from '../../services/leaderboardService';
import { DataTable } from '../../components/admin/DataTable';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Toast } from '../../components/common/Toast';
import { Trash2, RotateCcw, Trophy } from 'lucide-react';

export const AdminLeaderboardPage: React.FC = () => {
  const [results, setResults] = useState<GameResult[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadData = async () => {
    const data = await leaderboardService.getLeaderboard();
    setResults(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteRecord = async () => {
    if (deleteId) {
      await leaderboardService.deleteResult(deleteId);
      setToastMessage('Catatan skor berhasil dihapus.');
      setDeleteId(null);
      loadData();
    }
  };

  const handleResetAll = async () => {
    await leaderboardService.resetLeaderboard();
    setToastMessage('Leaderboard global telah direset bersih!');
    setIsResetConfirmOpen(false);
    loadData();
  };

  const columns = [
    {
      header: 'RANK & NAMA PEMAIN',
      accessor: (r: GameResult) => {
        const index = results.findIndex(item => item.id === r.id);
        const rank = index + 1;
        return (
          <div className="flex items-center gap-3">
            <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
              rank === 1 ? 'bg-amber-500 text-slate-950 shadow-md' : rank === 2 ? 'bg-slate-300 text-slate-950' : rank === 3 ? 'bg-amber-800 text-amber-100' : 'bg-chondro-surface text-slate-400'
            }`}>
              #{rank}
            </span>
            <div>
              <span className="font-black text-white block text-sm">{r.playerName}</span>
              <span className="text-[10px] text-slate-400">{new Date(r.playedAt).toLocaleString('id-ID')}</span>
            </div>
          </div>
        );
      }
    },
    {
      header: 'TOTAL SKOR',
      accessor: (r: GameResult) => (
        <span className="text-base font-black text-chondro-gold">
          {r.score.toLocaleString()} PTS
        </span>
      )
    },
    {
      header: 'MODE & AKURASI',
      accessor: (r: GameResult) => (
        <div className="space-y-0.5">
          <span className="px-2 py-0.5 bg-white/10 text-white rounded text-[10px] uppercase font-bold block w-fit">
            {r.mode} MODE
          </span>
          <span className="text-xs text-emerald-400 font-semibold block">{r.accuracy}% Akurasi</span>
        </div>
      )
    },
    {
      header: 'AKSI',
      accessor: (r: GameResult) => (
        <button
          onClick={() => setDeleteId(r.id)}
          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl"
          title="Hapus Rekor Ini"
        >
          <Trash2 size={16} />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-end">
        <Button
          variant="danger"
          icon={<RotateCcw size={16} />}
          onClick={() => setIsResetConfirmOpen(true)}
        >
          RESET LEADERBOARD GLOBAL
        </Button>
      </div>

      <DataTable
        data={results}
        columns={columns}
        searchPlaceholder="Cari nama pemain..."
        searchFilter={(r, query) =>
          r.playerName.toLowerCase().includes(query.toLowerCase()) ||
          r.mode.toLowerCase().includes(query.toLowerCase())
        }
      />

      {/* Delete Record Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Hapus Catatan Peringkat?"
        message="Apakah Anda yakin ingin menghapus catatan skor pemain ini?"
        onConfirm={handleDeleteRecord}
        onCancel={() => setDeleteId(null)}
      />

      {/* Reset Leaderboard Confirmation Modal */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        title="RESET SELURUH LEADERBOARD?"
        message="PERINGATAN! Seluruh riwayat skor pemain dan peringkat leaderboard akan dihapus total secara permanen!"
        onConfirm={handleResetAll}
        onCancel={() => setIsResetConfirmOpen(false)}
        confirmText="YA, RESET TOTAL"
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
};
