import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, ArrowLeft } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Harap isi semua kolom!');
      return;
    }

    if (!email.includes('@')) {
      setError('Format email tidak valid!');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter!');
      return;
    }

    adventureService.registerUser(name.trim(), email.trim());
    navigate('/chapters');
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.register}
          alt="Register Background"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Navigation */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate('/login')}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Form area over the parchment board */}
        <div className="relative z-10 px-6 pb-10 w-full flex flex-col items-center">
          <form
            onSubmit={handleRegister}
            className="w-full max-w-xs flex flex-col gap-2.5 bg-amber-50/90 backdrop-blur-sm p-4 rounded-2xl border-2 border-amber-500 shadow-xl"
          >
            <h3 className="text-center font-display font-black text-amber-950 text-lg uppercase tracking-wide">
              Daftar Pemain Baru
            </h3>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-1.5 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            {/* Name input */}
            <div className="relative flex items-center">
              <User className="absolute left-3 w-4 h-4 text-amber-700" />
              <input
                type="text"
                placeholder="Nama Lengkap / Panggilan"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white/90 border border-amber-400 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Email input */}
            <div className="relative flex items-center">
              <Mail className="absolute left-3 w-4 h-4 text-amber-700" />
              <input
                type="email"
                placeholder="Alamat Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white/90 border border-amber-400 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Password input */}
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-amber-700" />
              <input
                type="password"
                placeholder="Kata Sandi (min. 6 karakter)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white/90 border border-amber-400 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <GameButton
              type="submit"
              variant="red"
              size="md"
              fullWidth
              className="mt-1 font-black uppercase text-sm tracking-wide"
            >
              BUAT AKUN SEKARANG
            </GameButton>

            <div className="text-center text-[11px] font-bold pt-1 border-t border-amber-300 text-amber-900">
              Sudah punya akun?{' '}
              <Link to="/login" className="text-red-700 font-extrabold hover:underline">
                Masuk di sini
              </Link>
            </div>
          </form>
        </div>
      </div>
    </GameMobileLayout>
  );
};

