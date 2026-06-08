# ─────────────────────────────────────────────────────────
#  setup.ps1 — Bootstrap Laravel in Docker (Windows)
#  Run: .\setup.ps1
# ─────────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"

function Log   { param($msg) Write-Host "  ✅ $msg" -ForegroundColor Green }
function Info  { param($msg) Write-Host "  →  $msg" -ForegroundColor Cyan }
function Warn  { param($msg) Write-Host "  ⚠  $msg" -ForegroundColor Yellow }
function Title { param($msg) Write-Host "`n  $msg" -ForegroundColor Magenta }

Title "╔══════════════════════════════════════════╗"
Title "║   PaisaTrack Backend Setup (Windows)    ║"
Title "╚══════════════════════════════════════════╝"

# ── 1. Check Docker is running ───────────────────────────
Info "Checking Docker..."
try { docker info | Out-Null } catch { Write-Host "Docker not running!" -ForegroundColor Red; exit 1 }
Log "Docker is running"

# ── 2. Start containers ──────────────────────────────────
Info "Starting Docker containers..."
docker compose up -d
Log "Containers started"

# ── 3. Wait for MySQL to be ready ────────────────────────
Info "Waiting for MySQL to be healthy..."
$retries = 0
do {
    Start-Sleep -Seconds 3
    $health = docker inspect --format "{{.State.Health.Status}}" paisatrack_mysql 2>$null
    $retries++
    if ($retries -gt 20) { Write-Host "MySQL never became healthy!" -ForegroundColor Red; exit 1 }
} while ($health -ne "healthy")
Log "MySQL is healthy"

# ── 4. Create Laravel project if not yet installed ────────
if (Test-Path "composer.json") {
    Warn "composer.json exists — skipping Laravel install"
} else {
    Info "Installing Laravel..."
    docker compose exec app composer create-project laravel/laravel . --prefer-dist --no-interaction
    Log "Laravel installed"
}

# ── 5. Copy .env.docker → .env ───────────────────────────
Info "Copying .env..."
if (-Not (Test-Path ".env")) {
    Copy-Item ".env.docker" ".env"
    Log ".env created"
} else {
    Warn ".env already exists — keeping it"
}

# ── 6. Fix storage permissions ────────────────────────────
Info "Fixing permissions..."
docker compose exec app chmod -R 775 storage bootstrap/cache
Log "Permissions OK"

# ── 7. Generate app key ───────────────────────────────────
Info "Generating application key..."
docker compose exec app php artisan key:generate
Log "APP_KEY generated"

# ── 8. Install Cloudflare R2 / S3 storage driver ─────────
Info "Installing Flysystem S3 driver (for Cloudflare R2)..."
docker compose exec app composer require league/flysystem-aws-s3-v3 "^3.0" --no-interaction
Log "Flysystem S3 installed"

# ── 9. Install Sanctum (API auth) ────────────────────────
Info "Installing Laravel Sanctum..."
docker compose exec app composer require laravel/sanctum --no-interaction
docker compose exec app php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force
Log "Sanctum installed"

# ── 10. Run migrations ────────────────────────────────────
Info "Running migrations..."
docker compose exec app php artisan migrate --force
Log "Migrations complete"

# ── 11. Cache config ─────────────────────────────────────
Info "Optimising..."
docker compose exec app php artisan config:cache
docker compose exec app php artisan route:cache
Log "Cache warmed"

# ── Done ──────────────────────────────────────────────────
Write-Host ""
Write-Host "  ══════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  🎉 PaisaTrack Backend ready!" -ForegroundColor Green
Write-Host ""
Write-Host "  📌 App URL  : http://localhost:8000" -ForegroundColor Cyan
Write-Host "  📌 API Base : http://localhost:8000/api" -ForegroundColor Cyan
Write-Host "  📌 MySQL    : localhost:3306  (paisatrack / secret)" -ForegroundColor Cyan
Write-Host "  📌 Redis    : localhost:6379" -ForegroundColor Cyan
Write-Host "  ══════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
