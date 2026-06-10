# SIG Panti Sosial Tangerang (Next.js + Leaflet + PostGIS)

Sistem Informasi Geografis untuk pemetaan dan pencarian panti sosial (panti asuhan & panti jompo) di wilayah Tangerang.

## 🎯 Fitur Utama

### Untuk Pengunjung (User)
- 🗺️ **Peta Interaktif** dengan marker lokasi panti
- 🔍 **Pencarian & Filter**:
  - Filter berdasarkan tipe panti (Panti Asuhan / Panti Jompo)
  - **Filter berdasarkan wilayah** (Kabupaten Tangerang / Kota Tangerang)
  - Filter berdasarkan radius dari lokasi Anda
- 📍 **"Dekat Saya"** - Temukan panti terdekat menggunakan GPS
- 📊 **Halaman Detail Lengkap** untuk setiap panti
- 🧭 **Petunjuk Arah** ke panti pilihan
- 🖼️ **Galeri Foto** setiap panti

### Untuk Admin
- 🔐 **Dashboard Admin** dengan autentikasi (NextAuth)
- ➕ **Tambah Panti Baru** dengan form lengkap
- ✏️ **Edit & Update** data panti
- 🗑️ **Hapus** data panti
- 📸 **Upload Foto** (URL atau file)
- ✅ **Verifikasi** status panti

## 🛠️ Tech Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **Map:** Leaflet + React Leaflet + Leaflet Routing Machine
- **Database:** PostgreSQL 16+ with PostGIS extension
- **ORM:** Prisma
- **Authentication:** NextAuth.js (Credentials provider)
- **Validation:** Zod

## 📋 Prerequisites

- Node.js 20+
- PostgreSQL 16+ dengan ekstensi PostGIS
- (Opsional) Docker untuk menjalankan PostgreSQL lokal

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

#### Jika menggunakan Docker:
```bash
docker-compose up -d
```

#### Jika menggunakan PostgreSQL lokal:
```sql
-- Login ke PostgreSQL
psql -U postgres

-- Buat database
CREATE DATABASE sig_panti;

-- Aktifkan PostGIS extension
\c sig_panti
CREATE EXTENSION IF NOT EXISTS postgis;
```

### 3. Configure Environment

Buat file `.env` (gunakan `.env.example` sebagai template):

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/sig_panti?schema=public"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Run Migrations

```bash
npx prisma migrate deploy
npm run prisma:generate
```

### 5. Seed Data (PENTING!)

Import 15 data panti yang sudah ada:

```bash
npm run prisma:seed
```

### 6. Start Development Server

```bash
npm run dev
```

Buka browser:
- **Peta Publik:** http://localhost:3000
- **Admin Panel:** http://localhost:3000/admin

## 📚 Cara Menggunakan Filter Wilayah

1. Buka halaman utama (peta)
2. Gunakan dropdown **"Semua Wilayah"** di bagian pencarian
3. Pilih:
   - **Kabupaten Tangerang** - Hanya menampilkan panti di Kabupaten Tangerang
   - **Kota Tangerang** - Hanya menampilkan panti di Kota Tangerang
4. Filter dapat dikombinasikan dengan filter tipe dan radius

## 📁 Struktur Database

**Tabel Panti** (`panti`):
- `name`: Nama panti
- `type`: ORPHANAGE (Panti Asuhan) | NURSING_HOME (Panti Jompo)
- `region`: KABUPATEN_TANGERANG | KOTA_TANGERANG ✨ **NEW**
- `address`: Alamat lengkap
- `description`: Deskripsi panti
- `contactPhone`: Nomor telepon kontak
- `residentCount`: Jumlah penghuni
- `residentType`: INTERNAL (tinggal di panti) | EXTERNAL (santunan dari luar)
- `photoUrls`: Array URL foto (JSON)
- `verified`: Status verifikasi (boolean)
- `geom`: Koordinat geografis (PostGIS geography point)

## 🔄 Backup & Restore Data

### Export Data Panti Terbaru

Jika Anda menambahkan data baru dan ingin backup:

```bash
npm run export:data
```

Ini akan membuat:
- `prisma/panti-backup.json` - Backup JSON
- `prisma/seed.ts` - File seed ter-update

### Restore Data di Laptop Lain

Lihat panduan lengkap di **[DEPLOYMENT.md](DEPLOYMENT.md)**

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build untuk production
- `npm run start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Jalankan migration
- `npm run prisma:studio` - Buka Prisma Studio (GUI database)
- `npm run prisma:seed` - Import data panti
- `npm run export:data` - Export & backup data panti

## 🗺️ Cara Kerja Spatial Queries

Kolom `panti.geom` menggunakan tipe `geography(Point, 4326)` dari PostGIS, yang memungkinkan:

- ✅ Query jarak dalam meter (akurat untuk Indonesia)
- ✅ Pencarian radius dengan `ST_DWithin`
- ✅ Sorting berdasarkan jarak dari lokasi user
- ✅ Perhitungan jarak dengan `ST_Distance`

Contoh query:
```sql
-- Cari panti dalam radius 5 km dari koordinat user
SELECT * FROM panti
WHERE ST_DWithin(
  geom,
  ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
  5000  -- 5000 meter
);
```

## 🎓 Untuk Presentasi

Panduan lengkap setup di laptop untuk presentasi tersedia di:
👉 **[DEPLOYMENT.md](DEPLOYMENT.md)**

File ini berisi:
- Langkah-langkah setup dari awal
- Cara restore semua data panti
- Troubleshooting common issues
- Verifikasi setup berhasil

## 🐛 Troubleshooting

**Database connection error:**
- Pastikan PostgreSQL running
- Cek `DATABASE_URL` di `.env`

**PostGIS extension not found:**
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

**Data tidak muncul di peta:**
```bash
npm run prisma:seed
```

**Prisma Client error:**
```bash
npm run prisma:generate
```

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
