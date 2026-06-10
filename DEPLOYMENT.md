# 🚀 Panduan Deployment & Setup di Laptop Baru

Dokumen ini berisi panduan lengkap untuk setup project di laptop baru untuk presentasi.

## 📋 Prasyarat

1. Node.js (v18 atau lebih tinggi)
2. PostgreSQL dengan ekstensi PostGIS
3. Git

## 🛠️ Setup di Laptop Baru

### 1. Clone Repository

```bash
git clone <url-repository-anda>
cd sig-panti
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

#### A. Buat Database PostgreSQL

```bash
# Login ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE sig_panti;

# Aktifkan PostGIS extension
\c sig_panti
CREATE EXTENSION IF NOT EXISTS postgis;
\q
```

#### B. Setup Environment Variables

Buat file `.env` di root project:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/sig_panti?schema=public"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

**Penting:** Sesuaikan username, password, dan port PostgreSQL sesuai dengan setup laptop Anda.

### 4. Run Migrations

```bash
# Jalankan semua migrations untuk membuat tabel
npx prisma migrate deploy

# Generate Prisma Client
npm run prisma:generate
```

### 5. Import Data Panti (PENTING!)

```bash
# Import semua data panti yang sudah ada
npm run prisma:seed
```

Ini akan mengimport **15 data panti** yang sudah Anda tambahkan di komputer, termasuk:
- Nama panti
- Alamat lengkap
- Koordinat (lat/lng)
- Wilayah (Kabupaten/Kota Tangerang)
- Deskripsi
- Foto-foto
- Kontak
- Dan semua field lainnya

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka browser: `http://localhost:3000`

## ✅ Verifikasi Setup Berhasil

Setelah menjalankan langkah-langkah di atas, pastikan:

1. ✅ Peta muncul dengan benar
2. ✅ Semua 15 panti muncul di sidebar
3. ✅ Filter wilayah berfungsi (Kabupaten Tangerang & Kota Tangerang)
4. ✅ Dapat login ke admin panel di `/admin/login`
5. ✅ Marker panti muncul di peta sesuai koordinat

## 🔐 Login Admin

Default credentials (jika menggunakan seed):
- Email: admin@example.com
- Password: (sesuai yang Anda set)

**Catatan:** Jika Anda belum membuat admin user, buat manual melalui Prisma Studio:

```bash
npm run prisma:studio
```

## 📁 File Penting yang Perlu Di-Commit

Pastikan file-file ini ada di repository:

```
✅ prisma/seed.ts              (Data panti untuk import)
✅ prisma/panti-backup.json    (Backup JSON data panti)
✅ prisma/schema.prisma        (Schema database)
✅ prisma/migrations/          (Semua file migration)
✅ .env.example                (Template environment variables)
✅ DEPLOYMENT.md               (Panduan ini)
```

## 🔄 Update Data Panti

Jika Anda menambahkan/mengubah data panti di komputer dan ingin backup lagi:

```bash
# Export data terbaru
npm run export:data

# Commit file yang ter-update
git add prisma/seed.ts prisma/panti-backup.json
git commit -m "Update data panti"
git push
```

## 🐛 Troubleshooting

### Error: "Cannot connect to database"
- Pastikan PostgreSQL sudah running
- Cek DATABASE_URL di .env sudah benar
- Cek username, password, dan port PostgreSQL

### Error: "PostGIS extension not found"
```bash
# Login ke database dan install PostGIS
psql -U postgres -d sig_panti
CREATE EXTENSION IF NOT EXISTS postgis;
```

### Data panti tidak muncul
```bash
# Jalankan ulang seed
npm run prisma:seed
```

### Prisma Client error
```bash
# Generate ulang Prisma Client
npm run prisma:generate
```

## 📊 Struktur Data

Setiap panti memiliki field:
- `name`: Nama panti
- `type`: ORPHANAGE | NURSING_HOME
- `region`: KABUPATEN_TANGERANG | KOTA_TANGERANG
- `address`: Alamat lengkap
- `description`: Deskripsi panti
- `contactPhone`: Nomor telepon
- `residentCount`: Jumlah penghuni
- `residentType`: INTERNAL | EXTERNAL
- `photoUrls`: Array URL foto
- `verified`: Status verifikasi
- `lat`, `lng`: Koordinat geografis

## 🎯 Fitur Aplikasi

### User (Peta)
1. ✅ Lihat peta semua panti
2. ✅ Filter berdasarkan tipe (Panti Asuhan / Panti Jompo)
3. ✅ Filter berdasarkan wilayah (Kabupaten / Kota Tangerang)
4. ✅ Filter berdasarkan radius dari lokasi user
5. ✅ Lihat detail panti lengkap
6. ✅ Petunjuk arah ke panti (Google Maps)
7. ✅ Galeri foto panti

### Admin Panel
1. ✅ Tambah panti baru dengan form lengkap
2. ✅ Edit data panti yang sudah ada
3. ✅ Hapus data panti
4. ✅ Upload foto (URL atau file)
5. ✅ Set koordinat panti
6. ✅ Verifikasi panti

## 📞 Support

Jika ada masalah saat setup di laptop untuk presentasi, hubungi segera!

---

**Good luck untuk presentasinya! 🎉**
