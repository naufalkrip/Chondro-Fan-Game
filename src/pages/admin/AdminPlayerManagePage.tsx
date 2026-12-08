import React, { useState, useEffect } from 'react';
import { UserCheck, Search, RotateCcw, Trash2, Star, Coins } from 'lucide-react';
import { adventureService } from '../../services/adventureService';
import type { LeaderboardUser } from '../../types/adventure';

export const AdminPlayerManagePage: React.FC = () => {
  const [players, setPlayers] = useState<LeaderboardUser[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setPlayers(adventureService.getLeaderboard());
  }, []);

  const filtered = players.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleReset = (player: LeaderboardUser) => {
    if (window.confirm(`Reset progress untuk ${player.name}?`)) {
      const updated = players.map(p =>
        p.id === player.id ? { ...p, score: 0, stars: 0, chapter: 1 } : p
      );
      setPlayers(updated);
      adventureService.saveLeaderboard(updated);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Yakin ingin menghapus pemain ini?')) {
      const updated = players.filter(p => p.id !== id);
      setPlayers(updated);
      adventureService.saveLeaderboard(updated);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <UserCheck className="text-red-500" /> Manajemen Pemain
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pantau dan kelola akun pemain, skor, progres bintang, dan reset data.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pemain..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none w-56"
          />
        </div>
      </div>

      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Pemain</th>
                <th className="px-4 py-3">Chapter</th>
                <th className="px-4 py-3">Total Bintang</th>
                <th className="px-4 py-3">Skor</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3 font-bold text-white flex items-center gap-2.5">
                    <img
                      src={p.avatar}
                      alt={p.name}
                      className="w-8 h-8 rounded-full border border-slate-600 bg-slate-700"
                    />
                    <div>
                      <span>{p.name}</span>
                      <span className="block text-[10px] font-normal text-slate-400">
                        Rank #{p.rank}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold">Chapter {p.chapter}</td>
                  <td className="px-4 py-3 font-bold text-amber-400 flex items-center gap-1">
                    <Star size={13} className="fill-amber-400" /> {p.stars}
                  </td>
                  <td className="px-4 py-3 font-bold text-white">{p.score} pts</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleReset(p)}
                      title="Reset Skor"
                      className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      <RotateCcw size={12} className="inline mr-1" /> Reset
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="px-2 py-1 bg-red-700 hover:bg-red-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      <Trash2 size={12} className="inline mr-1" /> Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

