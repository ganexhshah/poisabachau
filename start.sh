#!/bin/bash
# ─────────────────────────────────────────────────────────
#  start.sh — Start PaisaTrack Backend (Docker) & Frontend
#  Run: ./start.sh
# ─────────────────────────────────────────────────────────

set -e

GREEN='\033[0;32m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "\n${GREEN}🚀 Starting PaisaTrack Fullstack Stack...${NC}\n"

# ── 1. Check if Docker is running ────────────────────────
echo -e "${CYAN}→ Checking Docker...${NC}"
if ! docker info >/dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running! Please start Docker first.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker is running.${NC}"

# ── 2. Spin up Backend (Docker) ─────────────────────────
echo -e "${CYAN}→ Starting Backend containers (Laravel Octane, MySQL, Redis, Nginx)...${NC}"
docker compose -f backend/docker-compose.yml up -d
echo -e "${GREEN}✅ Backend containers started successfully.${NC}"

# ── 3. Start Frontend (Next.js) ──────────────────────────
echo -e "${CYAN}→ Starting Frontend Development Server (Next.js)...${NC}"
cd frontend
npm run dev
