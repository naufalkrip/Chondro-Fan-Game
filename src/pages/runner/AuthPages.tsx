import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  User,
  LogIn,
  UserPlus,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { MobilePortraitShell, MENU_BG_PATH } from '../../components/layout/MobilePortraitShell';
import { runnerService } from '../../services/runnerService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

export const PlayerLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Harap isi username dan password!');
      return;
    }
    setLoading(true);
    try {
      await runnerService.loginPlayer(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa username & password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobilePortraitShell bgImage={MENU_BG_PATH} overlayMode="home" bgPosition="center center">
      <div className="flex-1 w-full h-full flex flex-col justify-between px-4 py-5 overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-slate-950/65 border border-amber-300/60 text-amber-200 font-display font-black text-[10px] tracking-widest uppercase">
            CHONDRO ADVENTURE
          </span>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 border border-slate-500 text-amber-300 text-[10px] font-black"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Admin
          </button>
        </div>

        <div className="w-full max-w-[340px] mx-auto my-auto bg-amber-50/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-2xl p-5 flex flex-col gap-3">
          <div className="text-center">
            <h1 className="font-display font-black text-xl text-amber-950 uppercase tracking-wide">
              Masuk Pemain
            </h1>
            <p className="text-[11px] font-bold text-amber-800 mt-0.5">
              {isSupabaseConfigured
                ? 'Masuk dengan akun pribadi Anda'
                : 'Simpan progres & skor leaderboard pribadimu'}
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-amber-700 absolute left-3.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nama Pemain (Username)"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-amber-700 absolute left-3.5" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 text-amber-700"
                aria-label="Toggle Password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-[11px] font-extrabold text-amber-900 hover:underline"
              >
                Lupa Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-gradient-to-b from-red-500 to-red-600 hover:brightness-110 active:scale-[0.97] text-white font-display font-black text-sm uppercase border-2 border-amber-300 shadow-lg flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Memeriksa...' : 'Masuk Sekarang'}
            </button>
          </form>

          <div className="pt-2 border-t border-amber-300/70 text-center text-xs font-bold text-amber-900">
            Belum punya akun?{' '}
            <Link to="/register" className="text-red-600 font-black hover:underline">
              Daftar Akun
            </Link>
          </div>
        </div>

        <div className="h-4" />
      </div>
    </MobilePortraitShell>
  );
};

export const PlayerRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (username.trim().length < 3) {
      setError('Nama pemain (username) minimal 3 karakter.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      await runnerService.registerPlayer(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobilePortraitShell bgImage={MENU_BG_PATH} overlayMode="home" bgPosition="center center">
      <div className="flex-1 w-full h-full flex flex-col justify-between px-4 py-5 overflow-y-auto">
        <div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 text-white text-xs font-extrabold border-2 border-amber-400"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>

        <div className="w-full max-w-[340px] mx-auto my-auto bg-amber-50/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-2xl p-5 flex flex-col gap-3">
          <div className="text-center">
            <h1 className="font-display font-black text-xl text-amber-950 uppercase tracking-wide">
              Daftar Akun Baru
            </h1>
            <p className="text-[11px] font-bold text-amber-800 mt-0.5">
              Cukup isi nama pemain dan password
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-amber-700 absolute left-3.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nama Pemain (Username)"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-amber-700 absolute left-3.5" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (minimal 6 karakter)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 text-amber-700"
                aria-label="Toggle Password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:brightness-105 active:scale-[0.97] text-amber-950 font-display font-black text-sm uppercase border-2 border-white shadow-lg flex items-center justify-center gap-2 mt-1"
            >
              <UserPlus className="w-4 h-4" />
              {loading ? 'Mendaftar...' : 'Daftar & Masuk'}
            </button>
          </form>

          <div className="pt-2 border-t border-amber-300/70 text-center text-xs font-bold text-amber-900">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-red-600 font-black hover:underline">
              Masuk di sini
            </Link>
          </div>
        </div>

        <div className="h-4" />
      </div>
    </MobilePortraitShell>
  );
};

export const PlayerForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [doneMsg, setDoneMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDoneMsg('');
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        await runnerService.requestPasswordReset(identifier);
        setDoneMsg(`Tautan reset password telah dikirim untuk akun ${identifier.trim()}.`);
      } else {
        await runnerService.requestPasswordReset(identifier);
        await runnerService.resetLocalPassword(identifier, newPassword);
        setDoneMsg('Password berhasil diperbarui! Silakan login dengan password baru.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobilePortraitShell bgImage={MENU_BG_PATH} overlayMode="home" bgPosition="center center">
      <div className="flex-1 w-full h-full flex flex-col justify-between px-4 py-5 overflow-y-auto">
        <div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 text-white text-xs font-extrabold border-2 border-amber-400"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>

        <div className="w-full max-w-[340px] mx-auto my-auto bg-amber-50/95 backdrop-blur-md rounded-3xl border-[3px] border-amber-400 shadow-2xl p-5 flex flex-col gap-3">
          <div className="text-center">
            <KeyRound className="w-8 h-8 text-amber-600 mx-auto mb-1" />
            <h1 className="font-display font-black text-xl text-amber-950 uppercase">
              Lupa Password
            </h1>
            <p className="text-[11px] font-bold text-amber-800 mt-0.5">
              Masukkan nama pemain (username) dan password baru Anda.
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}

          {doneMsg ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              <p className="text-xs font-bold text-slate-800">{doneMsg}</p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-2.5 rounded-2xl bg-amber-400 text-amber-950 font-display font-black text-xs uppercase"
              >
                Kembali ke Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-amber-700 absolute left-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Nama Pemain (Username)"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {!isSupabaseConfigured && (
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-amber-700 absolute left-3.5" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password Baru (min. 6 karakter)"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border-2 border-amber-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-display font-black text-sm uppercase border-2 border-white shadow-lg"
              >
                {loading ? 'Memproses...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>

        <div className="h-4" />
      </div>
    </MobilePortraitShell>
  );
};
