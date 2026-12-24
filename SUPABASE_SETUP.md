# ==============================================================================
# CHONDRO ADVENTURE — Panduan Setup Supabase & Menjalankan Proyek
# ==============================================================================

## 1. Struktur Arsitektur
- **Game Engine**: Phaser 3 (`src/game/`) — modular `BootScene`, `PreloadScene`, `MenuScene`, `GameScene`, `PauseScene`, `GameOverScene`.
- **Frontend UI**: React + TypeScript + Vite + Tailwind CSS (`src/pages/`, `src/components/`).
- **Dashboard Admin**: 15 modul lengkap (`src/admin/`) dengan proteksi role `admin` dan validasi 4 sprite sheet wajib.
- **Backend & Storage**: Supabase PostgreSQL + Supabase Auth + Supabase Storage (`supabase/schema.sql`).

## 2. Konfigurasi Supabase
1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase Anda, lalu salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Script SQL tersebut akan membuat:
   - Seluruh 19 tabel inti (`profiles`, `characters`, `character_animations`, `game_assets`, `backgrounds`, `obstacles`, `items`, `stages`, `stage_configurations`, `player_progress`, `player_characters`, `player_inventory`, `game_sessions`, `leaderboards`, `achievements`, `player_achievements`, `missions`, `game_settings`, `admin_users`).
   - Indeks performa, Foreign Key, serta Row Level Security (RLS) yang ketat (role `player` vs `admin`).
   - Bucket Storage `chondro-assets` beserta Storage Policies.
4. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
5. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari menu **Project Settings > API** di Supabase.
6. **Penting (Keamanan)**: Jangan pernah menaruh `service_role` key ke dalam `.env` frontend!
7. Untuk menjadikan akun sebagai Admin:
   - Daftarkan user melalui Supabase Authentication atau halaman Register game.
   - Jalankan query berikut di SQL Editor Supabase:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@chondroadventure.id';
     INSERT INTO public.admin_users (user_id, email, full_name, admin_level, is_active)
     SELECT id, email, display_name, 'super_admin', true FROM public.profiles WHERE email = 'admin@chondroadventure.id'
     ON CONFLICT (user_id) DO NOTHING;
     ```

## 3. Mode Fallback Lokal (Sebelum Kredensial Supabase Diisi)
Jika `.env` belum dikonfigurasi, aplikasi tetap dapat dijalankan dan diuji penuh menggunakan penyimpanan lokal (`localStorage` + IndexedDB untuk aset lokal sementara) sehingga gameplay Phaser 3, pemilihan karakter, dan dashboard admin langsung berfungsi tanpa error.
