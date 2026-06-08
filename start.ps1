# ─────────────────────────────────────────────────────────
#  start.ps1 — Start PaisaTrack Backend (Docker) & Frontend
#  Run: .\start.ps1
# ─────────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"

Write-Host "`n🚀 Starting PaisaTrack Fullstack Stack...`n" -ForegroundColor Magenta

# ── 1. Check if Docker is running ────────────────────────
Write-Host "→ Checking Docker..." -ForegroundColor Cyan
try {
    docker info | Out-Null
} catch {
    Write-Host "❌ Docker is not running! Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker is running." -ForegroundColor Green

# ── 2. Spin up Backend (Docker) ─────────────────────────
Write-Host "→ Starting Backend containers (Laravel Octane, MySQL, Redis, Nginx)..." -ForegroundColor Cyan
docker compose -f backend/docker-compose.yml up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start Docker containers." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Backend containers started successfully." -ForegroundColor Green

# ── 3. Start Frontend (Next.js) ──────────────────────────
Write-Host "→ Starting Frontend Development Server (Next.js)..." -ForegroundColor Cyan
Set-Location frontend
npm run dev
