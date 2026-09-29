import React, { useState, useEffect } from 'react';
import { AdminSettings } from '../../types/game';
import { gameService } from '../../services/gameService';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Toast } from '../../components/common/Toast';
import { Save, Settings, Music, User, LayoutGrid, Volume2, Shield } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    gameService.getSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await gameService.updateSettings(settings);
    setToastMessage('Pengaturan game berhasil diperbarui!');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 p-6 max-w-4xl">
      {/* Game Status Open/Closed */}
      <Card variant="glass" className="space-y-4 border-chondro-red/40">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-chondro-red/20 text-chondro-red rounded-xl">
            <Shield size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-white">STATUS SERVER GAME</h3>
            <p className="text-xs text-slate-400">Atur ketersediaan akses publik pemain ke game</p>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => setSettings({ ...settings, gameStatus: 'OPEN' })}
            className={`flex-1 py-3.5 px-4 rounded-2xl border font-black text-xs transition-all ${
              settings.gameStatus === 'OPEN'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/40 shadow-lg'
                : 'bg-chondro-surface border-white/10 text-slate-400'
            }`}
          >
            🟢 GAME DIPUBLIKASI (OPEN)
          </button>

          <button
            type="button"
            onClick={() => setSettings({ ...settings, gameStatus: 'CLOSED' })}
            className={`flex-1 py-3.5 px-4 rounded-2xl border font-black text-xs transition-all ${
              settings.gameStatus === 'CLOSED'
                ? 'bg-red-950/80 border-red-500 text-red-300 ring-2 ring-red-500/40 shadow-lg'
                : 'bg-chondro-surface border-white/10 text-slate-400'
            }`}
          >
            🔴 MAINTENANCE (CLOSED)
          </button>
        </div>
      </Card>

      {/* Mode Status Checkboxes */}
      <Card variant="glass" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
            <Settings size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-white">MODE PERMAINAN AKTIF</h3>
            <p className="text-xs text-slate-400">Pilih mode mana saja yang dibuka untuk pemain</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <label className="flex items-center gap-3 p-4 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer hover:bg-white/5">
            <input
              type="checkbox"
              checked={settings.enabledModes.song}
              onChange={e =>
                setSettings({
                  ...settings,
                  enabledModes: { ...settings.enabledModes, song: e.target.checked }
                })
              }
              className="w-5 h-5 accent-chondro-red rounded"
            />
            <div className="flex items-center gap-2">
              <Music size={16} className="text-chondro-red" />
              <span className="text-xs font-bold text-white">Tebak Lagu</span>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer hover:bg-white/5">
            <input
              type="checkbox"
              checked={settings.enabledModes.player}
              onChange={e =>
                setSettings({
                  ...settings,
                  enabledModes: { ...settings.enabledModes, player: e.target.checked }
                })
              }
              className="w-5 h-5 accent-amber-500 rounded"
            />
            <div className="flex items-center gap-2">
              <User size={16} className="text-amber-400" />
              <span className="text-xs font-bold text-white">Tebak Pemain</span>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer hover:bg-white/5">
            <input
              type="checkbox"
              checked={settings.enabledModes.formation}
              onChange={e =>
                setSettings({
                  ...settings,
                  enabledModes: { ...settings.enabledModes, formation: e.target.checked }
                })
              }
              className="w-5 h-5 accent-cyan-500 rounded"
            />
            <div className="flex items-center gap-2">
              <LayoutGrid size={16} className="text-cyan-400" />
              <span className="text-xs font-bold text-white">Tebak Formasi</span>
            </div>
          </label>
        </div>
      </Card>

      {/* Numeric & Toggles Config */}
      <Card variant="glass" className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="TIMER DEFAULT (DETIK)"
            type="number"
            value={settings.defaultTimer}
            onChange={e => setSettings({ ...settings, defaultTimer: Number(e.target.value) })}
          />

          <Input
            label="JUMLAH SOAL PER SESI GAME"
            type="number"
            value={settings.questionsPerGame}
            onChange={e => setSettings({ ...settings, questionsPerGame: Number(e.target.value) })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <label className="flex items-center gap-3 p-3.5 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.randomQuestion}
              onChange={e => setSettings({ ...settings, randomQuestion: e.target.checked })}
              className="w-4 h-4 accent-chondro-gold"
            />
            <span className="text-xs font-bold text-white">Acak Urutan Soal</span>
          </label>

          <label className="flex items-center gap-3 p-3.5 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.soundEffects}
              onChange={e => setSettings({ ...settings, soundEffects: e.target.checked })}
              className="w-4 h-4 accent-chondro-gold"
            />
            <span className="text-xs font-bold text-white">Efek Suara Sound</span>
          </label>

          <label className="flex items-center gap-3 p-3.5 bg-chondro-surface border border-white/10 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.leaderboardActive}
              onChange={e => setSettings({ ...settings, leaderboardActive: e.target.checked })}
              className="w-4 h-4 accent-chondro-gold"
            />
            <span className="text-xs font-bold text-white">Leaderboard Publik</span>
          </label>
        </div>
      </Card>

      <div className="flex justify-end pt-2">
        <Button variant="gold" size="lg" icon={<Save size={20} />} type="submit" className="shadow-xl">
          SIMPAN PENGATURAN GAME
        </Button>
      </div>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </form>
  );
};
