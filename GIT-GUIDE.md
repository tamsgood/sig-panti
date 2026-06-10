# 📦 Git Push & Pull Guide

Panduan singkat untuk push ke GitHub dan pull di laptop lain.

## 🔼 Push dari Komputer (Sekarang)

### 1. Cek Status File

```bash
git status
```

### 2. Add Semua File Penting

```bash
# Add semua file yang sudah dimodifikasi
git add .

# Pastikan file-file ini ter-add:
git add prisma/seed.ts
git add prisma/panti-backup.json
git add prisma/migrations/
git add DEPLOYMENT.md
git add GIT-GUIDE.md
git add .env.example
```

### 3. Commit dengan Pesan yang Jelas

```bash
git commit -m "feat: Add region filter & data backup for presentation"
```

Atau lebih detail:

```bash
git commit -m "feat: Add region filter and backup system

- Add region field (Kabupaten/Kota Tangerang) to panti table
- Add region filter to map UI (3-column layout)
- Add region field to admin forms (new & edit)
- Completely rebuild edit form to match new form
- Add export script to backup panti data
- Create seed.ts with all 15 panti data
- Add DEPLOYMENT.md for laptop setup guide
- Update README with new features
"
```

### 4. Push ke GitHub

```bash
# Jika pertama kali (belum ada remote)
git remote add origin https://github.com/username/sig-panti.git
git branch -M main
git push -u origin main

# Jika sudah ada remote
git push
```

## 🔽 Pull di Laptop (Besok untuk Presentasi)

### 1. Clone Repository (Jika Belum Ada)

```bash
git clone https://github.com/username/sig-panti.git
cd sig-panti
```

### 2. Atau Pull Update (Jika Sudah Ada)

```bash
cd sig-panti
git pull origin main
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Setup .env

Buat file `.env` (copy dari `.env.example`):

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux/Mac
cp .env.example .env
```

Edit file `.env` dan sesuaikan dengan database laptop:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/sig_panti?schema=public"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### 5. Setup Database

```bash
# Buat database dan enable PostGIS
# (lihat DEPLOYMENT.md untuk detail)

# Run migrations
npx prisma migrate deploy

# Generate Prisma Client
npm run prisma:generate

# Import semua 15 data panti
npm run prisma:seed
```

### 6. Jalankan Aplikasi

```bash
npm run dev
```

Buka: http://localhost:3000

## ✅ Verifikasi Sebelum Presentasi

Pastikan:
- ✅ Semua 15 panti muncul di peta
- ✅ Filter wilayah berfungsi (Kabupaten & Kota Tangerang)
- ✅ Filter tipe panti berfungsi
- ✅ Fitur "Dekat Saya" berfungsi
- ✅ Klik panti → detail page muncul
- ✅ Admin panel bisa login
- ✅ Admin bisa tambah/edit/hapus panti

## 🚨 Troubleshooting

### Error: "Cannot connect to database"
```bash
# Pastikan PostgreSQL running
# Cek dan update DATABASE_URL di .env
```

### Error: "PostGIS extension not found"
```sql
-- Login ke PostgreSQL
psql -U postgres -d sig_panti

-- Install PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;
```

### Panti tidak muncul
```bash
# Run ulang seed
npm run prisma:seed
```

### Error Prisma Client
```bash
# Generate ulang
npm run prisma:generate
```

## 📝 File Penting yang Harus Ada di GitHub

Pastikan file-file ini ter-commit:

```
✅ src/                          (semua source code)
✅ prisma/schema.prisma          (database schema)
✅ prisma/migrations/            (semua migration files)
✅ prisma/seed.ts                (15 data panti)
✅ prisma/panti-backup.json      (backup JSON)
✅ .env.example                  (template environment)
✅ package.json                  (dependencies)
✅ README.md                     (dokumentasi utama)
✅ DEPLOYMENT.md                 (panduan setup)
✅ GIT-GUIDE.md                  (panduan ini)

❌ .env                          (jangan commit!)
❌ node_modules/                 (jangan commit!)
❌ .next/                        (jangan commit!)
❌ src/generated/                (jangan commit!)
```

## 💡 Tips

1. **Commit sering** - Jangan tunggu sampai banyak perubahan
2. **Pesan commit jelas** - Jelaskan apa yang diubah
3. **Pull sebelum push** - Hindari conflict
4. **Test di laptop** - Setup ulang dari awal untuk memastikan semua file ada
5. **Backup .env** - Simpan file .env di tempat aman (tapi jangan commit!)

## 🎯 Quick Commands

```bash
# Lihat perubahan
git status
git diff

# Commit & Push
git add .
git commit -m "Your message"
git push

# Pull update terbaru
git pull

# Lihat history commit
git log --oneline

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Lihat remote URL
git remote -v
```

---

**Good luck! 🚀**
