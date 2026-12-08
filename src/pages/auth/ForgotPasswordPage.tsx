import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { SCREEN_ASSETS } from '../../utils/assets';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Harap masukkan alamat email yang valid!');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Background Visual Asset */}
        <img
          src={SCREEN_ASSETS.forgotPassword}
          alt="Forgot Password Background"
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

        {/* Lower interactive area over the empty parchment board */}
        <div className="relative z-10 px-6 pb-12 w-full flex flex-col items-center">
          <div className="w-full max-w-xs flex flex-col gap-3 bg-amber-50/90 backdrop-blur-sm p-5 rounded-2xl border-2 border-amber-500 shadow-xl text-center">
            <h3 className="font-display font-black text-amber-950 text-lg uppercase tracking-wide">
              Lupa Kata Sandi
            </h3>

            {sent ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <CheckCircle2 className="w-10 h-10 text-green-600 animate-bounce" />
                <p className="text-xs font-bold text-slate-800">
                  Tautan pemulihan kata sandi telah dikirim ke <span className="text-amber-900 font-extrabold">{email}</span>.
                </p>
                <GameButton
                  variant="gold"
                  size="sm"
                  onClick={() => navigate('/login')}
                  className="mt-3 w-full"
                >
                  KEMBALI KE LOGIN
                </GameButton>
              </div>
            ) : (
              <form onSubmit={handleReset} className="flex flex-col gap-3">
                <p className="text-[11px] font-semibold text-slate-700 leading-relaxed">
                  Masukkan email akun terdaftarmu untuk menerima instruksi pemulihan kata sandi.
                </p>

                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-1.5 rounded-xl text-xs font-bold text-center">
                    {error}
                  </div>
                )}

                <div className="relative flex items-center">
                  <Mail className="absolute left-3 w-4 h-4 text-amber-700" />
                  <input
                    type="email"
                    placeholder="Alamat Email Terdaftar"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white/90 border border-amber-400 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <GameButton
                  type="submit"
                  variant="gold"
                  size="md"
                  fullWidth
                  className="font-black uppercase text-sm tracking-wide"
                >
                  KIRIM INSTRUKSI
                </GameButton>

                <Link
                  to="/login"
                  className="text-[11px] font-bold text-amber-900 hover:underline pt-1 border-t border-amber-300"
                >
                  Kembali ke Halaman Masuk
                </Link>
              </form>
            )}
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

