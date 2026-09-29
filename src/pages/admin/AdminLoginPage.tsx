import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/authService';
import { Lock, ArrowLeft, ShieldCheck } from 'lucide-react';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onBackToGame: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  onBackToGame
}) => {
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Masukkan kata sandi admin!');
      return;
    }

    setLoading(true);
    setError('');

    const success = await authService.login(password);
    setLoading(false);

    if (success) {
      onLoginSuccess();
    } else {
      setError('Kata sandi admin salah! (Hint: chondro2026 atau admin123)');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-chondro-dark text-white relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-panel-glow border-chondro-red/40 rounded-3xl p-8 space-y-6 shadow-2xl shadow-chondro-red/20 text-center relative z-10"
      >
        <div className="w-16 h-16 bg-chondro-red/20 border border-chondro-red/40 text-chondro-red rounded-2xl flex items-center justify-center mx-auto shadow-lg">
          <ShieldCheck size={32} />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white">LOGIN ADMIN PANEL</h2>
          <p className="text-xs text-slate-400">
            CHONDRO FAN GAME — Masukkan kata sandi admin untuk mengakses dashboard pengelola.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <Input
            label="KATA SANDI ADMIN"
            type="password"
            placeholder="Masukkan sandi..."
            value={password}
            onChange={e => setPassword(e.target.value)}
            icon={<Lock size={18} />}
            error={error}
            autoFocus
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full shadow-xl"
          >
            {loading ? 'MEMERIKSA...' : 'LOGIN ADMIN ▶'}
          </Button>
        </form>

        <div className="pt-2 border-t border-white/10">
          <button
            onClick={onBackToGame}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Website Game Fans</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
