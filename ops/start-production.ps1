# Start guru-app (production) untuk dipakai di balik Cloudflare Tunnel.
# Jalankan dari root repo: powershell -ExecutionPolicy Bypass -File ops\start-production.ps1

$ErrorActionPreference = "Stop"
$Repo = Split-Path -Parent $PSScriptRoot
Set-Location $Repo

$envFile = Join-Path $Repo ".env.local"
if (-not (Test-Path $envFile)) {
  throw ".env.local tidak ditemukan. Salin .env.example -> .env.local dan isi nilainya."
}

# Pastikan NEXT_PUBLIC_APP_URL mengarah ke domain publik
$envContent = Get-Content $envFile -Raw
if ($envContent -notmatch "NEXT_PUBLIC_APP_URL=https://guru\.sekolahkupunya\.my\.id") {
  Write-Host "PERINGATAN: NEXT_PUBLIC_APP_URL belum diset ke https://guru.sekolahkupunya.my.id" -ForegroundColor Yellow
  Write-Host "Edit .env.local lalu jalankan ulang 'npm run build' (NEXT_PUBLIC_* dibake saat build)." -ForegroundColor Yellow
}

Write-Host "== Build production ==" -ForegroundColor Cyan
npm run build

# Next.js standalone butuh static/public disalin ke folder standalone.
$standalone = Join-Path $Repo ".next\standalone"
if (-not (Test-Path $standalone)) {
  throw "Build standalone tidak ditemukan di .next\standalone. Pastikan next.config.js memakai output: 'standalone'."
}

$staticSrc = Join-Path $Repo ".next\static"
$staticDst = Join-Path $standalone ".next\static"
New-Item -ItemType Directory -Force -Path (Split-Path $staticDst -Parent) | Out-Null
if (Test-Path $staticSrc) {
  Copy-Item -Recurse -Force $staticSrc $staticDst
}

$publicSrc = Join-Path $Repo "public"
$publicDst = Join-Path $standalone "public"
if (Test-Path $publicSrc) {
  Copy-Item -Recurse -Force $publicSrc $publicDst
}

Write-Host "`n== Start production di http://localhost:3000 ==" -ForegroundColor Cyan
Write-Host "Buka terminal lain dan jalankan: cloudflared tunnel --config `"$env:USERPROFILE\.cloudflared\config-guru.yml`" run guru-app"
$env:PORT = "3000"
$env:HOSTNAME = "0.0.0.0"
node (Join-Path $standalone "server.js")
