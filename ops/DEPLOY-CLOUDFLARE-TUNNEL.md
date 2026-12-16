# Deploy guru-app ke `https://guru.sekolahkupunya.my.id` (Cloudflare Tunnel)

Pola sama seperti `erapor.sekolahkupunya.my.id`: subdomain di `sekolahkupunya.my.id`, trafik masuk lewat Cloudflare Tunnel ke app lokal.

## Ringkasan keputusan
- **Domain**: `guru.sekolahkupunya.my.id`
- **Mode**: production (`npm run build` + `npm run start`)
- **Origin lokal**: `http://localhost:3000`
- **Akses**: lindungi dengan Cloudflare Access (allowlist email) — direkomendasikan karena app menyimpan data kelas & nama siswa.
- **Repo sumber (yang sudah berisi fix terbaru)**: `C:\Users\MUHAMMAD SAUKI\Documents\Projects\guru-app` (commit `f4e559f`/`fb1f563`).

> Catatan: folder `D:\MODUL AI\Default Project` **bukan** repo guru-app (isinya file modul). Jalankan semua perintah di repo di atas.

## 0) Prasyarat
- Domain `sekolahkupunya.my.id` sudah di-manage Cloudflare (zone aktif).
- Node.js + npm terpasang.
- Akses ke Supabase project `saukiguru` (ref `ckppyzgkshhlbfyxhchg`).
- `cloudflared` terpasang:

```powershell
winget install --id Cloudflare.cloudflared --accept-source-agreements --accept-package-agreements
# buka PowerShell baru setelah install
cloudflared --version
```

## 1) Set env produksi (WAJIB sebelum build)
Edit `C:\Users\MUHAMMAD SAUKI\Documents\Projects\guru-app\.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# (opsional) SUPABASE_SERVICE_ROLE_KEY=...

# WAJIB: URL publik (NEXT_PUBLIC_* dibake saat build)
NEXT_PUBLIC_APP_URL=https://guru.sekolahkupunya.my.id
```

Lalu build ulang setiap kali `NEXT_PUBLIC_APP_URL` berubah:

```powershell
cd "C:\Users\MUHAMMAD SAUKI\Documents\Projects\guru-app"
npm ci
npm run build
```

## 2) Sesuaikan Supabase Auth (WAJIB)
Supabase Dashboard → project `saukiguru` → Authentication → URL Configuration:
- **Site URL**: `https://guru.sekolahkupunya.my.id`
- **Redirect URLs** (tambahkan, jangan hapus localhost):
  - `https://guru.sekolahkupunya.my.id/auth/callback`
  - `http://localhost:3000/auth/callback` (untuk dev)

Tanpa ini, login/magic-link/reset password akan redirect ke URL yang salah.

## 3) Buat tunnel (sekali)
Cara cepat (skrip):

```powershell
cd "C:\Users\MUHAMMAD SAUKI\Documents\Projects\guru-app"
powershell -ExecutionPolicy Bypass -File ops\setup-cloudflare-tunnel.ps1
```

Atau manual:

```powershell
cloudflared tunnel login
cloudflared tunnel create guru-app
cloudflared tunnel route dns guru-app guru.sekolahkupunya.my.id
```

Catat `<TUNNEL-ID>`. Skrip menulis config ke `%USERPROFILE%\.cloudflared\config-guru.yml`:

```yaml
tunnel: <TUNNEL-ID>
credentials-file: C:\Users\<USER>\.cloudflared\<TUNNEL-ID>.json
ingress:
  - hostname: guru.sekolahkupunya.my.id
    service: http://localhost:3000
    originRequest:
      connectTimeout: 30s
  - service: http_status:404
```

## 4) Jalankan (2 proses)
Terminal 1 (app, production):

```powershell
cd "C:\Users\MUHAMMAD SAUKI\Documents\Projects\guru-app"
npm run start
# atau: powershell -ExecutionPolicy Bypass -File ops\start-production.ps1
```

Terminal 2 (tunnel):

```powershell
cloudflared tunnel --config "$env:USERPROFILE\.cloudflared\config-guru.yml" run guru-app
```

Verifikasi: buka `https://guru.sekolahkupunya.my.id` dan `https://guru.sekolahkupunya.my.id/api/health`.

## 5) (Disarankan) Batasi akses dengan Cloudflare Access
Karena data berisi nama siswa/nilai:
1. Cloudflare Zero Trust → Access → Applications → **Add self-hosted**.
2. Application domain: `guru.sekolahkupunya.my.id`.
3. Policy: **Allow** hanya email guru yang diizinkan (atau domain email sekolah).
4. Simpan. Coba akses dari browser non-allowlist untuk memastikan terblokir.

## 6) Jalankan otomatis saat boot (opsional)
Jadikan app dan tunnel sebagai service:

- **Tunnel (Windows service, jalankan sebagai Admin):**
  ```powershell
  # service install membaca %USERPROFILE%\.cloudflared\config.yml (default)
  copy "$env:USERPROFILE\.cloudflared\config-guru.yml" "$env:USERPROFILE\.cloudflared\config.yml"
  cloudflared service install
  ```
- **App**: gunakan Task Scheduler (At log on / At startup) untuk menjalankan `npm run start` di folder repo, atau bungkus dengan NSSM. Pastikan build sudah dilakukan setelah setiap update.

## 7) Checklist pasca-deploy
- [ ] `https://guru.sekolahkupunya.my.id/api/health` mengembalikan `healthy`.
- [ ] Login/logout & callback Supabase bekerja (redirect kembali ke domain guru).
- [ ] Generate dokumen AI bekerja (butuh waktu 20-60 dtk; 503/high demand sekarang di-retry).
- [ ] Cloudflare Access aktif (jika dipilih).
- [ ] `NEXT_PUBLIC_APP_URL` benar dan build dilakukan SETELAH nilainya diset.

## Catatan keamanan
- Jangan commit `.env.local` / credential tunnel (`*.json`, `cert.pem`).
- Revoke PAT Supabase yang sempat dibagikan di chat sebelumnya: https://supabase.com/dashboard/account/tokens.
- `output: 'standalone'` sudah aktif di `next.config.js` (berguna bila nanti pindah ke Docker/service wrapper).