import React, { useState, useEffect } from 'react';
import { Gift, Edit2, CheckCircle2 } from 'lucide-react';
import { adventureService } from '../../services/adventureService';
import type { DailyRewardItem } from '../../types/adventure';

export const AdminRewardPage: React.FC = () => {
  const [rewards, setRewards] = useState<DailyRewardItem[]>([]);
  const [editingReward, setEditingReward] = useState<DailyRewardItem | null>(null);

  useEffect(() => {
    setRewards(adventureService.getDailyRewards());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReward) return;
    const updated = rewards.map(r => (r.day === editingReward.day ? editingReward : r));
    setRewards(updated);
    adventureService.saveRewards(updated);
    setEditingReward(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Gift className="text-red-500" /> Manajemen Reward Harian
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Atur jenis hadiah (koin, nyawa, bintang, hint) dan jumlah reward hari ke-1 s.d. ke-7.
        </p>
      </div>

      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Hari</th>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3">Jenis Reward</th>
                <th className="px-4 py-3">Jumlah Hadiah</th>
                <th className="px-4 py-3">Status Pemain</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {rewards.map(r => (
                <tr key={r.day} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3 font-bold text-white">Hari ke-{r.day}</td>
                  <td className="px-4 py-3 font-bold text-white">{r.label}</td>
                  <td className="px-4 py-3 capitalize">
                    <span className="px-2 py-0.5 rounded-full bg-slate-700 text-amber-300 text-[10px] font-black">
                      {r.rewardType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-white">+{r.amount}</td>
                  <td className="px-4 py-3">
                    {r.claimed ? (
                      <span className="text-green-400 font-bold flex items-center gap-1">
                        <CheckCircle2 size={13} /> Terklaim
                      </span>
                    ) : r.isToday ? (
                      <span className="text-yellow-400 font-bold">Tersedia Hari Ini</span>
                    ) : (
                      <span className="text-slate-500">Terkunci</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setEditingReward(r)}
                      className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold"
                    >
                      <Edit2 size={12} className="inline mr-1" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingReward && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-base font-black text-white">
              Edit Hadiah {editingReward.label}
            </h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Jenis Reward</label>
                <select
                  value={editingReward.rewardType}
                  onChange={e =>
                    setEditingReward({ ...editingReward, rewardType: e.target.value as any })
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                >
                  <option value="coins">Koin (Coins)</option>
                  <option value="lives">Nyawa (Lives)</option>
                  <option value="stars">Bintang (Stars)</option>
                  <option value="hint">Bantuan Hint</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300">Jumlah Hadiah</label>
                <input
                  type="number"
                  min={1}
                  value={editingReward.amount}
                  onChange={e =>
                    setEditingReward({ ...editingReward, amount: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-red-500 mt-1"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReward(null)}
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

