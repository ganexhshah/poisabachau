# PaisaTrack Backend — Laravel + Docker

Full-stack Docker setup for the **PaisaTrack** personal finance API.

## Stack

| Service | Image | Port |
|---------|-------|------|
| **Laravel (PHP 8.3 FPM)** | `php:8.3-fpm-alpine` | 9000 (internal) |
| **Nginx** | `nginx:1.27-alpine` | **8000** → 80 |
| **MySQL 8** | `mysql:8.0` | **3306** |
| **Redis 7** | `redis:7-alpine` | **6379** |
| Queue Worker | PHP-FPM | — |
| Scheduler | PHP-FPM | — |

---

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- [Git](https://git-scm.com/)

### First-time Setup (Fresh Install)

```bash
# 1. Clone / navigate to backend folder
cd backend

# 2. Start Docker containers
docker compose up -d

# 3. Run the setup script (creates Laravel, configures env, migrates DB)
bash setup.sh
```

> App will be available at **http://localhost:8000**

---

## 📦 Common Commands

### Using `make`

```bash
make help           # Show all commands
make up             # Start containers
make down           # Stop containers
make shell          # Open shell in app container
make migrate        # Run migrations
make migrate-fresh  # Drop all + re-migrate + seed
make logs           # Tail all logs
make test           # Run tests
```

### Manual Docker

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f

# Open app shell
docker compose exec app sh

# Run artisan
docker compose exec app php artisan <command>

# Open MySQL
docker compose exec mysql mysql -u paisatrack -psecret paisatrack

# Open Redis CLI
docker compose exec redis redis-cli
```

---

## 🗂️ Project Structure

```
backend/
├── docker/
│   ├── mysql/
│   │   ├── my.cnf          # MySQL config
│   │   └── init/           # SQL files run on first start
│   ├── nginx/
│   │   ├── nginx.conf      # Nginx virtual host
│   │   └── logs/           # Access & error logs
│   ├── php/
│   │   ├── Dockerfile      # PHP 8.3-FPM + extensions
│   │   └── php.ini         # PHP configuration
│   └── redis/
│       └── redis.conf      # Redis configuration
├── .dockerignore
├── .env.docker             # Template .env for Docker
├── docker-compose.yml
├── Makefile
├── setup.sh                # One-shot setup script
└── [Laravel files after setup]
```

---

## 🔧 Environment Variables

Key variables in `.env.docker` (auto-copied to `.env` by `setup.sh`):

| Variable | Value |
|----------|-------|
| `DB_HOST` | `mysql` (service name) |
| `DB_DATABASE` | `paisatrack` |
| `DB_USERNAME` | `paisatrack` |
| `DB_PASSWORD` | `secret` |
| `REDIS_HOST` | `redis` |
| `CACHE_DRIVER` | `redis` |
| `SESSION_DRIVER` | `redis` |
| `QUEUE_CONNECTION` | `redis` |

---

## 🌐 API Access from Frontend

The Next.js frontend at `http://localhost:3000` can call the API at:

```
http://localhost:8000/api
```

Sanctum stateful domains are pre-configured for `localhost:3000`.

---

## 📊 Redis Databases

| DB | Purpose |
|----|---------|
| `0` | Cache |
| `1` | Sessions |
| `2` | Queues |
