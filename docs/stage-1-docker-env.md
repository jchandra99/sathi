# Stage 1 Docker Environment Reference

Copy `backend/.env.example` to `backend/.env` and update these values when running with `docker compose up -d --build`:

```env
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8080

DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=sathi
DB_USERNAME=sathi_app
DB_PASSWORD=sathi_dev_change_me

CACHE_STORE=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

REDIS_CLIENT=phpredis
REDIS_HOST=redis
REDIS_PORT=6379
```

> Local Windows XAMPP dev (without Docker) runs cleanly with `DB_CONNECTION=sqlite`, `CACHE_STORE=database`, and `QUEUE_CONNECTION=database` (or `REDIS_CLIENT=predis` once Redis/Memurai is available).
