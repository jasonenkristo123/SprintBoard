# SprintBoard

**SprintBoard** adalah aplikasi web manajemen proyek dan task pribadi berbasis **Kanban Board** yang ringan, cepat, dan terstruktur. Dibangun menggunakan monorepo **SvelteKit 3 (Svelte 5)** di sisi frontend dan **ElysiaJS + Drizzle ORM (PostgreSQL)** di sisi backend dengan autentikasi **Better Auth**.

---

## Fitur Utama

- **Autentikasi & Keamanan Lengkap**
  - Registrasi dengan verifikasi email (SMTP), Login Email & Password, serta Google OAuth melalui **Better Auth**.
  - Proteksi route di sisi server (`src/hooks.server.ts` & `(main)/+layout.server.ts`) sehingga halaman terproteksi tidak dapat diakses sebelum login.
  - Perlindungan **IDOR** pada setiap endpoint backend dengan validasi kepemilikan `userId`.
- **Dashboard Ringkasan (`/dashboard`)**
  - Statistik agregasi proyek & task (`Total Proyek`, `Total Task`, `Dikerjakan`, `Selesai`, dan persentase penyelesaian) dari endpoint khusus `/api/dashboard/summary`.
  - Daftar proyek aktif dengan progress bar serta daftar task terbaru dengan fitur centang selesai cepat dan pengurutan.
- **Manajemen Proyek (`/projects`)**
  - CRUD proyek (Tambah, Edit + ubah status `active` / `completed` / `archived`, Hapus) dengan pencarian instan dan filter status.
- **Kanban Board (`/projects/[id]`)**
  - Papan Kanban 3 kolom (**To Do**, **In Progress**, **Done**) dengan fitur *drag-and-drop* menggunakan `svelte-dnd-action`.
  - Filter prioritas task (`Rendah`, `Medium`, `Tinggi`), progress bar keseluruhan proyek, dan modal CRUD task.
- **Profil Pengguna (`/profile`)**
  - Pembaruan data diri (`Nama`, `Bio`, `Peran Spesialisasi`, `Zona Waktu`, `Foto Profil`) dan perubahan kata sandi.
- **Sidebar Responsif**
  - Mendukung mode *collapsible icon* (`Ctrl + B` / klik rail) di desktop dan *slide-out drawer* di perangkat mobile, lengkap dengan tombol logout.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Runtime & Package Manager** | [Bun](https://bun.sh/) |
| **Frontend** | SvelteKit 3, Svelte 5 (Runes), TypeScript, Tailwind CSS v4, shadcn-svelte, `@lucide/svelte`, `svelte-dnd-action` |
| **Backend** | ElysiaJS, Better Auth, Swagger (`@elysiajs/swagger`), Nodemailer |
| **Database & ORM** | PostgreSQL, Drizzle ORM, Drizzle Kit |

---

## Struktur Proyek

```text
SprintBoard/
├── package.json                       # Workspace root scripts
└── apps/
    ├── api/                           # Backend ElysiaJS (Port 3000)
    │   ├── drizzle/                   # File migrasi SQL Drizzle
    │   └── src/
    │       ├── index.ts               # Entry point Elysia + CORS + Swagger
    │       ├── db/
    │       │   ├── index.ts           # Koneksi PostgreSQL + Drizzle
    │       │   └── schema/            # Schema tabel (users, session, account, verification, projects, tasks)
    │       ├── modules/
    │       │   ├── dashboard/         # GET /api/dashboard/summary (agregasi SQL)
    │       │   ├── project/           # CRUD /api/projects
    │       │   └── tasks/             # CRUD /api/projects/:id/tasks
    │       └── shared/
    │           ├── auth.ts            # Konfigurasi Better Auth (Email, Verification, Google OAuth)
    │           ├── auth-middleware.ts # Macro `{ auth: true }` untuk proteksi route API
    │           └── mailer.ts          # Pengirim email verifikasi (Nodemailer)
    │
    └── web/                           # Frontend SvelteKit (Port 5173)
        └── src/
            ├── app.d.ts               # Definisi tipe `App.Locals`
            ├── env.ts                 # Deklarasi environment variable publik
            ├── hooks.server.ts        # Server middleware proteksi route (auth guard)
            ├── lib/
            │   ├── api.ts             # `apiFetch` (native fetch wrapper) & `authClient`
            │   ├── components/ui/     # Komponen UI shadcn-svelte
            │   └── shared/components/ # `AppSidebar.svelte`, dll.
            └── routes/
                ├── (auth)/            # Halaman publik: `/login`, `/register`
                └── (main)/            # Halaman terproteksi: `/dashboard`, `/projects`, `/projects/[id]`, `/profile`
```

---

## Cara Menjalankan Proyek

### 1. Prasyarat
- **Bun** (`>= 1.x`)
- **PostgreSQL** yang sudah berjalan secara lokal atau via Docker

### 2. Install Dependencies
Jalankan di root folder proyek:
```bash
bun install
```

### 3. Konfigurasi Environment Variables
Buat file `.env` di masing-masing aplikasi:

**`apps/api/.env`**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/sprintboard"

BETTER_AUTH_SECRET="ganti-dengan-random-secret-minimal-32-karakter"
BETTER_AUTH_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:5173"

# Opsional: untuk pengiriman email verifikasi via SMTP
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="emailkamu@gmail.com"
SMTP_PASS="app-password-smtp"

# Opsional: untuk Login dengan Google
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**`apps/web/.env`**
```env
PUBLIC_API_URL=http://localhost:3000
```

### 4. Setup Database (Drizzle)
Masuk ke folder `apps/api` lalu sinkronkan schema ke PostgreSQL:
```bash
cd apps/api
bun run db:push
```
*(Atau gunakan `bun run db:migrate` jika menjalankan file migrasi di folder `drizzle/`.)*

### 5. Jalankan Aplikasi (Development)
Dari root folder `SprintBoard`:
```bash
bun run dev
```

Setelah berjalan:
- **Frontend Web:** `http://localhost:5173`
- **Backend API:** `http://localhost:3000`
- **Dokumentasi API (Swagger):** `http://localhost:3000/docs`

---

## Dokumentasi Kode & Arsitektur

### 1. Daftar Endpoint API
Semua endpoint di bawah `/api/projects`, `/api/projects/:id/tasks`, dan `/api/dashboard` dilindungi oleh macro `{ auth: true }` yang memverifikasi cookie session Better Auth.

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `ALL` | `/api/auth/*` | Seluruh endpoint autentikasi Better Auth (Sign Up, Sign In, Sign Out, Verify Email, OAuth Google, Get Session, Update User, Change Password) |
| `GET` | `/api/dashboard/summary` | Ringkasan statistik total proyek, total task, task dikerjakan, task selesai, dan persentase penyelesaian |
| `GET` | `/api/projects` | Mengambil semua proyek milik user yang sedang login |
| `GET` | `/api/projects/:id` | Mengambil detail 1 proyek berdasarkan `id` dan kepemilikan `userId` |
| `POST` | `/api/projects` | Membuat proyek baru (`name`, `description?`, `category?`) |
| `PATCH` | `/api/projects/:id` | Memperbarui proyek (`name?`, `description?`, `category?`, `status?`) |
| `DELETE` | `/api/projects/:id` | Menghapus proyek beserta task di dalamnya (cascade) |
| `GET` | `/api/projects/:id/tasks` | Mengambil semua task di dalam proyek tertentu |
| `POST` | `/api/projects/:id/tasks` | Menambahkan task baru (`title`, `description`, `priority`, `due_date?`) |
| `PUT` | `/api/projects/:id/tasks/:taskId` | Memperbarui task (`title?`, `description?`, `priority?`, `status?`, `due_date?`) |
| `DELETE` | `/api/projects/:id/tasks/:taskId` | Menghapus task tertentu |

### 2. Pola Arsitektur Backend (`apps/api/src/modules/*`)
Setiap modul fitur dipisahkan menjadi **3 file**:
- **`model.ts`** — Skema validasi input (`params`, `body`) menggunakan Elysia TypeBox (`t`) dan export tipe TypeScript (`Static<typeof ...>`).
- **`service.ts`** — Logika bisnis dan query database Drizzle ORM, termasuk pengecekan kepemilikan `userId` (`isProjectOwner`) untuk mencegah **IDOR**.
- **`index.ts`** — Definisi routing HTTP Elysia dengan `prefix` dan middleware `{ auth: true }`.

### 3. Pola Arsitektur Frontend (`apps/web/src/routes/(main)/*`)
Setiap halaman fitur disusun secara modular untuk menjaga *separation of concerns*:
- **`types/*.ts`** — Definisi tipe TypeScript yang selaras dengan payload & response API.
- **`hooks/*.svelte.ts`** — Class state berbasis Svelte 5 Runes (`$state`, `$derived`) yang menangani pemanggilan API menggunakan wrapper native **`apiFetch`** (`credentials: "include"`, tanpa Eden Treaty).
- **`components/*.svelte`** — Komponen UI yang menerima `store` melalui `$props()` (header, konten/papan kanban, dan modal CRUD).
- **`+page.svelte`** — Menginisialisasi instance store, memuat data awal pada `onMount`, dan merangkai komponen.

### 4. Perintah Pengecekan Kode (Typecheck)
```bash
# Cek TypeScript backend
cd apps/api && bun run typecheck

# Cek Svelte & TypeScript frontend
cd apps/web && bun run check
```

---

Made by Jason Enkristo
