# Setup Cloudflare Tunnel untuk guru.sekolahkupunya.my.id
# Jalankan di PowerShell (bukan sebagai Admin kecuali step service install).
# Prasyarat: domain sekolahkupunya.my.id sudah aktif di Cloudflare (DNS zone).

$ErrorActionPreference = "Stop"
$Hostname = "guru.sekolahkupunya.my.id"
$TunnelName = "guru-app"
$LocalService = "http://localhost:3000"
$Repo = Split-Path -Parent $PSScriptRoot

Write-Host "== Guru App -> https://$Hostname ==" -ForegroundColor Cyan
Write-Host "Repo: $Repo"

# 1) Pastikan cloudflared ada
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
  Write-Host "cloudflared belum terpasang. Instal dengan:" -ForegroundColor Yellow
  Write-Host "  winget install --id Cloudflare.cloudflared --accept-source-agreements --accept-package-agreements"
  Write-Host "Lalu buka PowerShell baru dan jalankan skrip ini lagi."
  exit 1
}
cloudflared --version

# 2) Login (sekali; membuka browser untuk authorize zone sekolahkupunya.my.id)
$cert = Join-Path $env:USERPROFILE ".cloudflared\cert.pem"
if (-not (Test-Path $cert)) {
  Write-Host "`nLogin ke Cloudflare (pilih zone sekolahkupunya.my.id)..." -ForegroundColor Cyan
  cloudflared tunnel login
} else {
  Write-Host "`ncert.pem sudah ada, lewati login." -ForegroundColor Green
}

# 3) Buat tunnel (idempoten secara manual: cek dulu)
$existing = cloudflared tunnel list --output json | ConvertFrom-Json | Where-Object { $_.name -eq $TunnelName }
if (-not $existing) {
  Write-Host "`nMembuat tunnel '$TunnelName'..." -ForegroundColor Cyan
  cloudflared tunnel create $TunnelName
  $existing = cloudflared tunnel list --output json | ConvertFrom-Json | Where-Object { $_.name -eq $TunnelName }
} else {
  Write-Host "`nTunnel '$TunnelName' sudah ada." -ForegroundColor Green
}

$tunnelId = $existing.id
if (-not $tunnelId) { throw "Gagal mendapatkan tunnel ID. Cek: cloudflared tunnel list" }
Write-Host "Tunnel ID: $tunnelId"

# 4) Tulis config
$cfDir = Join-Path $env:USERPROFILE ".cloudflared"
$cred = Join-Path $cfDir "$tunnelId.json"
$configPath = Join-Path $cfDir "config-guru.yml"
@"
tunnel: $tunnelId
credentials-file: $cred

ingress:
  - hostname: $Hostname
    service: $LocalService
    originRequest:
      connectTimeout: 30s
  - service: http_status:404
"@ | Set-Content -Path $configPath -Encoding UTF8
Write-Host "Config ditulis: $configPath" -ForegroundColor Green

# 5) Route DNS (membuat CNAME guru.sekolahkupunya.my.id -> <tunnel>.cfargotunnel.com)
Write-Host "`nMendaftarkan DNS $Hostname -> tunnel..." -ForegroundColor Cyan
cloudflared tunnel route dns $TunnelName $Hostname

Write-Host "`n== SELESAI SETUP TUNNEL ==" -ForegroundColor Green
Write-Host "Langkah berikutnya:"
Write-Host "  1. Pastikan .env.local berisi NEXT_PUBLIC_APP_URL=https://$Hostname"
Write-Host "  2. Di Supabase Auth > URL Configuration:"
Write-Host "     - Site URL: https://$Hostname"
Write-Host "     - Redirect URLs: https://$Hostname/auth/callback"
Write-Host "  3. Build & jalankan production (di folder repo):"
Write-Host "       npm ci"
Write-Host "       npm run build"
Write-Host "       npm run start"
Write-Host "  4. Jalankan tunnel (terminal terpisah):"
Write-Host "       cloudflared tunnel --config `"$configPath`" run $TunnelName"
Write-Host "  5. (Opsional, jalan otomatis sebagai Windows service - jalankan sebagai Admin):"
Write-Host "       cloudflared service install"
Write-Host "     Catatan: service install memakai %USERPROFILE%\.cloudflared\config.yml default."
Write-Host "     Salin config-guru.yml ke config.yml bila ini satu-satunya tunnel di mesin ini."
