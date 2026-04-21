# Feature: User Registration API

## Overview

Implementasi fitur registrasi user baru dengan endpoint `POST /api/users`.  
Stack yang digunakan: **Bun + ElysiaJS + Drizzle ORM + MySQL + bcrypt**.

---

## Struktur Folder Target

Setelah implementasi selesai, struktur folder `src/` harus terlihat seperti ini:

```
src/
├── db/
│   ├── index.ts               # Koneksi database (sudah ada)
│   └── schema/
│       └── users.ts           # Schema tabel users (perlu diupdate)
├── routes/
│   └── users-routes.ts        # Routing ElysiaJS untuk users
├── services/
│   └── users-services.ts      # Logic bisnis (registrasi, cek email, hash password)
└── index.ts                   # Entry point (perlu diupdate: daftarkan route baru)
```

---

## Spesifikasi

### Tabel `users`

| Kolom        | Tipe           | Keterangan                    |
|--------------|----------------|-------------------------------|
| `id`         | INT, AUTO INC  | Primary key                   |
| `name`       | VARCHAR(255)   | Not null                      |
| `email`      | VARCHAR(255)   | Not null, unique              |
| `password`   | VARCHAR(255)   | Not null, disimpan sebagai hash bcrypt |
| `created_at` | TIMESTAMP      | Default: current timestamp    |

### Endpoint

- **Method:** `POST`
- **URL:** `/api/users`

**Request Body:**
```json
{
    "name": "john doe",
    "email": "john@gmail.com",
    "password": "12345"
}
```

**Response (sukses) — HTTP 201:**
```json
{
    "data": "OK"
}
```

**Response (error: email sudah terdaftar) — HTTP 400:**
```json
{
    "error": "EMAIL SUDAH TERDAFTAR"
}
```

---

## Tahapan Implementasi

### Tahap 1 — Install Dependency `bcrypt`

Install library untuk hashing password:

```bash
bun add bcryptjs
bun add -d @types/bcryptjs
```

---

### Tahap 2 — Update Schema Drizzle (`src/db/schema/users.ts`)

Ubah isi file `src/db/schema/users.ts` agar sesuai dengan spesifikasi tabel:

- Kolom: `id`, `name`, `email`, `password`, `created_at`
- `email` harus bersifat `unique()`
- `created_at` menggunakan `.defaultNow()`
- Hapus semua kolom lama yang tidak sesuai

---

### Tahap 3 — Generate & Jalankan Migration

Setelah schema diupdate, jalankan perintah berikut untuk membuat file migration dan mengeksekusinya ke database:

```bash
bunx drizzle-kit generate
bunx drizzle-kit migrate
```

> Pastikan MySQL sudah berjalan dan `.env` sudah dikonfigurasi dengan benar sebelum menjalankan perintah ini.

---

### Tahap 4 — Buat Service (`src/services/users-services.ts`)

Buat file baru `src/services/users-services.ts` yang berisi logic bisnis:

1. **Fungsi `findUserByEmail(email)`**
   - Query ke database: cari user berdasarkan email
   - Return: data user jika ditemukan, atau `null` jika tidak ada

2. **Fungsi `createUser({ name, email, password })`**
   - Hash password menggunakan `bcryptjs` dengan salt rounds `10`
   - Insert data user baru ke tabel `users`
   - Return: hasil insert

---

### Tahap 5 — Buat Route (`src/routes/users-routes.ts`)

Buat file baru `src/routes/users-routes.ts` yang berisi routing ElysiaJS:

1. Definisikan route `POST /api/users`
2. Ambil `name`, `email`, `password` dari request body
3. Panggil `findUserByEmail(email)` dari service
4. Jika email sudah ada → return HTTP 400 dengan `{ error: "EMAIL SUDAH TERDAFTAR" }`
5. Jika belum ada → panggil `createUser(...)` dari service → return HTTP 201 dengan `{ data: "OK" }`

---

### Tahap 6 — Daftarkan Route di Entry Point (`src/index.ts`)

Update file `src/index.ts` untuk mendaftarkan route users:

- Import `users-routes.ts`
- Gunakan `.use(usersRoutes)` pada instance Elysia
- Pastikan server tetap berjalan di port yang sama

---

### Tahap 7 — Testing

Uji endpoint menggunakan `curl`, Postman, atau tool sejenis:

**Test registrasi berhasil:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@gmail.com","password":"12345"}'
```
Expected response: `{"data":"OK"}`

**Test email duplikat (kirim request yang sama dua kali):**
Expected response: `{"error":"EMAIL SUDAH TERDAFTAR"}`

---

## Catatan Penting

- **Jangan** simpan password plaintext ke database. Selalu hash menggunakan `bcryptjs` sebelum insert.
- **Jangan** commit file `.env` ke git.
- Validasi input (nama, email, password tidak boleh kosong) bisa ditambahkan di layer route sebagai bonus.
