import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GameResult } from '../types/game';
import { leaderboardService } from '../services/leaderboardService';
import { Button } from '../components/common/Button';
import { Trophy, ArrowLeft, Award, Flame, User, Music, LayoutGrid } from 'lucide-react';

interface LeaderboardPageProps {
  onBack: () => void;
  highlightPlayerName?: string;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  onBack,
  highlightPlayerName
}) => {
  const [results, setResults] = useState<GameResult[]>([]);
  const [selectedMode, setSelectedMode] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const data = await leaderboardService.getLeaderboard();
      setResults(data);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  const filteredResults = selectedMode === 'all'
    ? results
    : results.filter(r => r.mode === selectedMode);

  const top3 = filteredResults.slice(0, 3);
  const remaining = filteredResults.slice(3);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 space-y-8 my-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white px-3 py-2 bg-chondro-surface rounded-xl border border-white/10 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>KEMBALI</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-chondro-gold/20 border border-chondro-gold/40 text-chondro-gold text-xs font-black rounded-full uppercase tracking-widest flex items-center gap-1.5">
            <Trophy size={14} /> LEADERBOARD GLOBAL
          </span>
        </div>
      </div>

      {/* Main Title & Filters */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
          PAPAN SKOR TERTINGGI 🏆
        </h1>
        <p className="text-xs md:text-sm text-slate-300">
          Daftar fans terbaik yang telah membuktikan keahlian tentang MB Chondro Wonopringgo.
        </p>

        {/* Filter Pills */}
        <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
          {[
            { id: 'all', label: 'Semua Mode', icon: <Trophy size={14} /> },
            { id: 'song', label: 'Tebak Lagu', icon: <Music size={14} /> },
            { id: 'player', label: 'Tebak Pemain', icon: <User size={14} /> },
            { id: 'formation', label: 'Tebak Formasi', icon: <LayoutGrid size={14} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedMode(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedMode === tab.id
                  ? 'bg-chondro-gold text-slate-950 shadow-lg shadow-amber-500/30'
                  : 'bg-chondro-surface text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Podium Top 3 Cards */}
      {!loading && top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Rank 2 (Silver) */}
          {top3[1] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel p-6 rounded-3xl border-slate-400/40 text-center space-y-3 relative md:mt-6 order-2 md:order-1"
            >
              <div className="w-12 h-12 bg-slate-400/20 border-2 border-slate-300 text-slate-200 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
                🥈
              </div>
              <div>
                <span className="text-xs uppercase font-extrabold text-slate-400">RANK 2</span>
                <h3 className="text-lg font-black text-white truncate">{top3[1].playerName}</h3>
              </div>
              <div className="text-xl font-black text-slate-200">{top3[1].score.toLocaleString()} PTS</div>
              <span className="text-[10px] text-slate-400 block font-semibold">Akurasi: {top3[1].accuracy}%</span>
            </motion.div>
          )}

          {/* Rank 1 (Gold Podium Center) */}
          {top3[0] && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel-glow p-8 rounded-3xl border-amber-400/60 text-center space-y-3 relative shadow-2xl shadow-amber-500/20 order-1 md:order-2 bg-gradient-to-b from-amber-950/40 via-chondro-card to-chondro-surface"
            >
              <div className="w-16 h-16 bg-amber-500/20 border-2 border-amber-400 text-amber-300 rounded-3xl flex items-center justify-center mx-auto text-3xl font-black shadow-lg shadow-amber-500/40">
                🥇
              </div>
              <div>
                <span className="text-xs uppercase font-black text-amber-400 tracking-wider">CHAMPION — RANK 1</span>
                <h3 className="text-2xl font-black text-white truncate">{top3[0].playerName}</h3>
              </div>
              <div className="text-3xl font-black text-gradient-gold">{top3[0].score.toLocaleString()} PTS</div>
              <div className="flex items-center justify-center gap-2 text-xs text-amber-300 font-extrabold pt-1">
                <Flame size={14} className="text-orange-500 fill-orange-500" /> Max Combo x{top3[0].maxCombo}
              </div>
            </motion.div>
          )}

          {/* Rank 3 (Bronze) */}
          {top3[2] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel p-6 rounded-3xl border-amber-700/40 text-center space-y-3 relative md:mt-8 order-3"
            >
              <div className="w-12 h-12 bg-amber-800/20 border-2 border-amber-600 text-amber-500 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
                🥉
              </div>
              <div>
                <span className="text-xs uppercase font-extrabold text-amber-600">RANK 3</span>
                <h3 className="text-lg font-black text-white truncate">{top3[2].playerName}</h3>
              </div>
              <div className="text-xl font-black text-amber-400">{top3[2].score.toLocaleString()} PTS</div>
              <span className="text-[10px] text-slate-400 block font-semibold">Akurasi: {top3[2].accuracy}%</span>
            </motion.div>
          )}
        </div>
      )}

      {/* Remaining Ranks List Table */}
      <div className="glass-panel rounded-3xl p-6 border-white/10 space-y-4">
        <h3 className="text-sm uppercase font-extrabold tracking-wider text-slate-300 px-1">
          PERINGKAT LAINNYA
        </h3>

        {remaining.length > 0 ? (
          <div className="space-y-2">
            {remaining.map((item, idx) => {
              const isCurrentPlayer = highlightPlayerName && item.playerName.toLowerCase() === highlightPlayerName.toLowerCase();
              const rank = idx + 4;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                    isCurrentPlayer
                      ? 'bg-chondro-red/20 border-chondro-red shadow-lg shadow-chondro-red/20 text-white ring-2 ring-chondro-red'
                      : 'bg-chondro-surface/80 border-white/5 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-8 text-center text-sm font-black text-slate-400">
                      #{rank}
                    </span>
                    <div>
                      <span className="text-sm font-extrabold text-white block">
                        {item.playerName}
                        {isCurrentPlayer && <span className="ml-2 text-xs font-bold text-chondro-red">(Kamu)</span>}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(item.playedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} • Akurasi {item.accuracy}%
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-black text-chondro-gold block">
                      {item.score.toLocaleString()} PTS
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">
                      {item.mode} MODE
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 text-xs font-medium">
            Belum ada peringkat tambahan untuk mode ini.
          </div>
        )}
      </div>

      {/* Footer Back Button */}
      <div className="flex justify-center">
        <Button variant="secondary" size="lg" icon={<ArrowLeft size={18} />} onClick={onBack}>
          KEMBALI KE MENU
        </Button>
      </div>
    </div>
  );
};
