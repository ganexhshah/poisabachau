#!/bin/bash
# ─────────────────────────────────────────────────────────
#  setup.sh — Bootstrap Laravel inside Docker
#  Run once after: docker compose up -d
# ─────────────────────────────────────────────────────────

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${GREEN}✅ $1${NC}"; }
info() { echo -e "${CYAN}→  $1${NC}"; }
warn() { echo -e "${YELLOW}⚠  $1${NC}"; }

echo ""
echo "  ╔═══════════════════════════════════════╗"
echo "  ║   PaisaTrack Backend Setup Script     ║"
echo "  ╚═══════════════════════════════════════╝"
echo ""

# ── 1. Check if Laravel is already installed ─────────────
if [ -f "composer.json" ]; then
  warn "composer.json already exists — skipping Laravel install."
else
  info "Creating fresh Laravel project..."
  docker compose run --rm app composer create-project laravel/laravel . --prefer-dist --no-interaction
  log "Laravel project created"
fi

# ── 2. Copy .env.docker → .env ───────────────────────────
info "Copying .env.docker → .env"
cp .env.docker .env
log ".env ready"

# ── 3. Set permissions ────────────────────────────────────
info "Setting storage permissions..."
docker compose exec app chmod -R 775 storage bootstrap/cache
docker compose exec app chown -R laravel:laravel storage bootstrap/cache
log "Permissions set"

# ── 4. Generate app key ───────────────────────────────────
info "Generating application key..."
docker compose exec app php artisan key:generate
log "APP_KEY generated"

# ── 5. Run migrations ─────────────────────────────────────
info "Running database migrations..."
docker compose exec app php artisan migrate --force
log "Migrations complete"

# ── 6. Install Laravel Sanctum (API auth) ─────────────────
info "Installing Laravel Sanctum..."
docker compose exec app composer require laravel/sanctum --no-interaction
docker compose exec app php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force
docker compose exec app php artisan migrate --force
log "Sanctum installed"

# ── 7. Clear & optimize ───────────────────────────────────
info "Optimizing..."
docker compose exec app php artisan config:cache
docker compose exec app php artisan route:cache
log "Cache warmed"

echo ""
echo -e "${GREEN}  ═══════════════════════════════════════════${NC}"
echo -e "${GREEN}  🎉 PaisaTrack Backend is ready!${NC}"
echo ""
echo -e "  📌 App URL  : ${CYAN}http://localhost:8000${NC}"
echo -e "  📌 MySQL    : ${CYAN}localhost:3306${NC}  (paisatrack / secret)"
echo -e "  📌 Redis    : ${CYAN}localhost:6379${NC}"
echo -e "  📌 API base : ${CYAN}http://localhost:8000/api${NC}"
echo -e "${GREEN}  ═══════════════════════════════════════════${NC}"
echo ""
