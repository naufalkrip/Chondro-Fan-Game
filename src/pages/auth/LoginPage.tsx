import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Harap isi semua kolom!');
      return;
    }

    const success = adventureService.loginWithDemo(email.trim(), password.trim());
    if (success) {
      navigate('/chapters');
    } else {
      // Allow any valid email format with at least 6 char password
      if (email.includes('@') && password.length >= 6) {
        adventureService.registerUser(email.split('@')[0], email);
        navigate('/chapters');
      } else {
        setError('Email atau password salah! (Gunakan demo: demo@chondro.id / chondro123)');
      }
    }
  };

  const handleAutoFillDemo = () => {
    setEmail('demo@chondro.id');
    setPassword('chondro123');
    setError('');
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.login}
          alt="Login Background"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Navigation */}
        <div className="relative z-10 p-4">
          <button
            onClick={() => navigate('/chapters')}
            className="w-10 h-10 rounded-full bg-amber-950/70 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Lower interactive area over the empty parchment board */}
        <div className="relative z-10 px-6 pb-10 w-full flex flex-col items-center">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-xs flex flex-col gap-2.5 bg-amber-50/90 backdrop-blur-sm p-4 rounded-2xl border-2 border-amber-500 shadow-xl"
          >
            <h3 className="text-center font-display font-black text-amber-950 text-lg uppercase tracking-wide">
              Masuk Akun Pemain
            </h3>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-1.5 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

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
                type={showPassword ? 'text' : 'password'}
                placeholder="Kata Sandi"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-9 py-2 bg-white/90 border border-amber-400 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-amber-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Action buttons */}
            <GameButton
              type="submit"
              variant="gold"
              size="md"
              fullWidth
              className="mt-1 font-black uppercase text-sm tracking-wide"
            >
              MASUK SEKARANG
            </GameButton>

            <button
              type="button"
              onClick={handleAutoFillDemo}
              className="text-[11px] font-bold text-amber-800 underline hover:text-amber-950 text-center"
            >
              Klik untuk Isi Akun Demo Cepat
            </button>

            {/* Links */}
            <div className="flex items-center justify-between text-[11px] font-bold pt-1 border-t border-amber-300 text-amber-900">
              <Link to="/register" className="hover:underline">
                Daftar Baru
              </Link>
              <Link to="/forgot-password" className="text-amber-800 hover:underline">
                Lupa Sandi?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </GameMobileLayout>
  );
};

