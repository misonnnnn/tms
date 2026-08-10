# Client Project Tracker (TMS)

Simple app for digital agency project managers to track client projects.

## Stack

- **Backend:** Laravel 12 API (Sanctum auth)
- **Frontend:** Next.js
- **Database:** MySQL (Docker) or local MySQL/Laragon

## Default admin account

After seeding:

- **Email:** `admin@example.com`
- **Password:** `password`

Change this in **Settings** after first login.

---

## Getting started (choose one)

### Option A — Docker (recommended for quick start)

**Requirements:** Docker Desktop installed and running.

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api

> **Note:** Local Docker uses `Dockerfile.local` via Compose. Railway uses Nixpacks (`backend/railway.toml`) and ignores those local Dockerfiles.

Useful commands:

```bash
# Stop everything
docker compose down

# View backend logs
docker compose logs -f backend

# Rebuild after dependency changes
docker compose up --build
```

---

### Option B — Local setup (Laragon / manual)

**Requirements:** PHP 8.2+, Composer, Node.js 20+, and MySQL (Laragon/XAMPP/etc.).

#### 1) Create the database first

Before configuring Laravel, create an empty MySQL database.

**Laragon example:**
1. Start Laragon (MySQL must be running)
2. Open **HeidiSQL** / phpMyAdmin / MySQL CLI
3. Create a database named `tms`

**MySQL CLI example:**

```sql
CREATE DATABASE tms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2) Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Then update `.env` to match the database you created:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tms
DB_USERNAME=root
DB_PASSWORD=
```

> Use your real MySQL username/password if they are not empty.

Then run:

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

API: http://127.0.0.1:8000/api

#### 3) Frontend

```bash
cd frontend
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

```bash
npm run dev
```

App: http://localhost:3000

---

## Main features

- Projects CRUD
- Search, filter (status/priority), sort
- Authentication (Sanctum)
- Settings (profile + password)
- **Admin can create / edit / delete user accounts** (Admin and PM roles)

## API overview

| Method | Endpoint | Notes |
|--------|----------|--------|
| POST | `/api/login` | Public |
| GET | `/api/user` | Auth |
| POST | `/api/logout` | Auth |
| GET/POST | `/api/projects` | Auth |
| GET/PUT/DELETE | `/api/projects/{id}` | Auth |
| PUT | `/api/settings/profile` | Auth |
| PUT | `/api/settings/password` | Auth |
| GET/POST | `/api/users` | Admin only — list & create accounts |
| GET/PUT/DELETE | `/api/users/{id}` | Admin only — view, update, delete |

Query params for projects: `search`, `status`, `priority`, `sort_by`, `sort_dir`

## Assumptions

- The app is for a **digital agency** where staff (Admin / PM) manage **shared** client projects.
- A default **admin** account is created by `db:seed` and should be changed after first login.
- **New staff accounts are created by Admin** in the Users page (not public self-registration).
- Roles are simple: **`admin`** (can manage users) and **`pm`** (can manage projects).
- Authentication uses **Laravel Sanctum API tokens** (Bearer token), suitable for separate frontend/backend hosts.
- Local MySQL database name is **`tms`** unless changed in `.env`.
- Docker setup creates its own MySQL, PHP, and Node environment (Laragon/XAMPP not required for Option A).
- Production split is assumed as **Railway (Laravel API)** + **Vercel (Next.js)**, though other hosts work too.
- Laravel's default Vite/`package.json` assets are **not required** for this API (the UI is the Next.js app).
- Email verification, OAuth, and complex permissions are **out of scope** for this version.
