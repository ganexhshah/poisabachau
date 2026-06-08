# ─────────────────────────────────────────────────────────
#  PaisaTrack Backend — Makefile
#  Usage: make <target>
# ─────────────────────────────────────────────────────────

DC = docker compose
APP = $(DC) exec app

.PHONY: help install build up down restart logs shell \
        migrate seed fresh test composer artisan \
        cache-clear optimize tinker

help: ## Show this help message
	@echo ""
	@echo "  PaisaTrack Docker Commands"
	@echo "  ─────────────────────────────────────────"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""

# ── Setup ─────────────────────────────────────────────────

install: ## Fresh install: copy .env, build, install deps, key, migrate
	@echo "→ Copying .env.docker → .env"
	cp -n .env.docker .env || true
	@echo "→ Building images"
	$(DC) build --no-cache
	@echo "→ Starting services"
	$(DC) up -d
	@echo "→ Installing Composer dependencies"
	$(APP) composer install --no-interaction --prefer-dist
	@echo "→ Generating application key"
	$(APP) php artisan key:generate
	@echo "→ Running migrations"
	$(APP) php artisan migrate --force
	@echo ""
	@echo "  ✅ Done! App running at http://localhost:8000"

# ── Docker lifecycle ──────────────────────────────────────

build: ## Build / rebuild all Docker images
	$(DC) build

up: ## Start all containers
	$(DC) up -d

down: ## Stop all containers
	$(DC) down

restart: ## Restart all containers
	$(DC) restart

stop: ## Stop without removing containers
	$(DC) stop

ps: ## Show running containers
	$(DC) ps

# ── Logs ──────────────────────────────────────────────────

logs: ## Tail all container logs
	$(DC) logs -f

logs-app: ## Tail app (PHP) logs
	$(DC) logs -f app

logs-nginx: ## Tail Nginx logs
	$(DC) logs -f nginx

logs-mysql: ## Tail MySQL logs
	$(DC) logs -f mysql

logs-queue: ## Tail queue worker logs
	$(DC) logs -f queue

# ── Shell access ──────────────────────────────────────────

shell: ## Open shell in app container
	$(APP) sh

shell-mysql: ## Open MySQL CLI
	$(DC) exec mysql mysql -u paisatrack -psecret paisatrack

shell-redis: ## Open Redis CLI
	$(DC) exec redis redis-cli

# ── Laravel artisan ───────────────────────────────────────

artisan: ## Run artisan command. e.g: make artisan CMD="route:list"
	$(APP) php artisan $(CMD)

migrate: ## Run database migrations
	$(APP) php artisan migrate

migrate-fresh: ## Drop all tables and re-run migrations
	$(APP) php artisan migrate:fresh --seed

seed: ## Run database seeders
	$(APP) php artisan db:seed

rollback: ## Rollback last migration
	$(APP) php artisan migrate:rollback

tinker: ## Open Laravel Tinker REPL
	$(APP) php artisan tinker

# ── Cache & optimization ──────────────────────────────────

cache-clear: ## Clear all Laravel caches
	$(APP) php artisan cache:clear
	$(APP) php artisan config:clear
	$(APP) php artisan route:clear
	$(APP) php artisan view:clear

optimize: ## Cache config, routes, views for production
	$(APP) php artisan config:cache
	$(APP) php artisan route:cache
	$(APP) php artisan view:cache

# ── Composer ──────────────────────────────────────────────

composer: ## Run composer command. e.g: make composer CMD="require package/name"
	$(APP) composer $(CMD)

composer-install: ## Install composer dependencies
	$(APP) composer install

composer-update: ## Update composer dependencies
	$(APP) composer update

# ── Testing ───────────────────────────────────────────────

test: ## Run PHPUnit tests
	$(APP) php artisan test

test-coverage: ## Run tests with coverage
	$(APP) php artisan test --coverage

# ── Laravel Sanctum / API ─────────────────────────────────

sanctum-install: ## Install Sanctum and publish config
	$(APP) composer require laravel/sanctum
	$(APP) php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
	$(APP) php artisan migrate
