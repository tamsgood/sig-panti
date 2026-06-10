# 🔧 Troubleshooting Guide

## Filter Wilayah Tidak Bekerja

### Gejala:
- Filter wilayah sudah dipilih (Kabupaten/Kota Tangerang)
- Tapi semua 15 panti masih muncul
- Marker di peta tidak terfilter

### Penyebab:
Data panti di database belum memiliki nilai `region` (masih NULL)

### Solusi:

#### 1. Cek distribusi wilayah panti
```bash
npm run check-region
```

Output yang benar:
```
KABUPATEN TANGERANG: 5 panti
KOTA TANGERANG: 10 panti
TOTAL: 15 panti
```

#### 2. Jika ada panti dengan region NULL:
```bash
# Set default ke KOTA_TANGERANG dulu
npm run set-default-region

# Lalu edit manual dari admin panel
```

#### 3. Setelah update region, export ulang:
```bash
npm run export:data
```

#### 4. Refresh browser
Tekan `Ctrl + Shift + R` atau `Cmd + Shift + R` untuk hard refresh

---

## Database Connection Error

### Gejala:
```
Environment variable not found: DATABASE_URL
```

### Solusi:
1. Pastikan file `.env` ada di root project
2. Cek isi `.env`:
   ```env
   DATABASE_URL="postgresql://user:pass@localhost:5432/sig_panti?schema=public"
   ```
3. Restart development server

---

## PostGIS Extension Not Found

### Gejala:
```
error: type "geography" does not exist
```

### Solusi:
```sql
-- Login ke PostgreSQL
psql -U postgres -d sig_panti

-- Install PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- Verify
\dx
```

---

## Prisma Client Error

### Gejala:
```
@prisma/client did not initialize yet
```

### Solusi:
```bash
# Generate Prisma Client
npm run prisma:generate

# Jika masih error, hapus dan generate ulang
rm -rf src/generated
npm run prisma:generate
```

---

## Data Panti Tidak Muncul

### Gejala:
- Peta kosong, tidak ada marker
- Sidebar menunjukkan 0 hasil

### Solusi:

#### 1. Cek database ada data atau tidak:
```bash
npm run check-region
```

#### 2. Jika kosong, import data:
```bash
npm run prisma:seed
```

#### 3. Cek API response:
Buka: `http://localhost:3000/api/panti`

Seharusnya return JSON dengan array `items` berisi 15 panti.

---

## Migration Error

### Gejala:
```
Migration ... failed to apply
```

### Solusi:

#### Opsi 1: Reset database (HAPUS SEMUA DATA!)
```bash
# Backup data dulu
npm run export:data

# Reset
npx prisma migrate reset

# Import ulang
npm run prisma:seed
```

#### Opsi 2: Apply manual
```bash
npx prisma migrate deploy
```

---

## Development Server Error

### Gejala:
```
Error: Port 3000 is already in use
```

### Solusi:

#### Windows:
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (ganti PID dengan nomor dari output di atas)
taskkill /PID <PID> /F
```

#### Linux/Mac:
```bash
# Find and kill
lsof -ti:3000 | xargs kill -9
```

---

## Koordinat Tidak Muncul di Peta

### Gejala:
- Panti ada di sidebar
- Tapi tidak ada marker di peta

### Penyebab:
Field `lat` atau `lng` NULL di database

### Solusi:
1. Edit panti dari admin panel
2. Isi koordinat latitude & longitude
3. Simpan

Cara mendapat koordinat:
1. Buka Google Maps
2. Klik kanan pada lokasi panti
3. Klik koordinat untuk copy
4. Format: `-6.178306, 106.630981`

---

## Filter Tidak Update Setelah Pilih

### Gejala:
- Pilih filter tapi hasil tidak berubah
- Loading tidak muncul

### Solusi:
1. Buka Developer Console (F12)
2. Cek tab Network
3. Lihat apakah ada request ke `/api/panti?...`
4. Cek response API

Jika tidak ada request:
- Kemungkinan JavaScript error
- Cek tab Console untuk error

---

## Admin Login Gagal

### Gejala:
```
Invalid credentials
```

### Solusi:
1. Cek apakah ada admin user di database
2. Buka Prisma Studio: `npm run prisma:studio`
3. Lihat tabel `admin_users`
4. Jika kosong, buat admin baru
5. Password harus di-hash dengan bcrypt

---

## Map Tidak Loading

### Gejala:
- Peta area abu-abu/blank
- Atau error "Failed to load tiles"

### Penyebab:
- Tidak ada koneksi internet
- Tile server (OpenStreetMap) down

### Solusi:
1. Cek koneksi internet
2. Refresh browser
3. Tunggu beberapa menit (tile server mungkin busy)

---

## Foto Tidak Muncul

### Gejala:
- Di detail page, area foto kosong
- Atau broken image icon

### Penyebab:
- URL foto tidak valid/broken
- Server hosting foto down
- CORS issue

### Solusi:
1. Edit panti dari admin
2. Cek URL foto masih valid
3. Buka URL di browser baru
4. Jika broken, ganti dengan URL baru

---

## Error Saat Export Data

### Gejala:
```bash
npm run export:data
# Error: Cannot connect to database
```

### Solusi:
1. Pastikan dev server tidak running (port conflict)
2. Atau gunakan port berbeda di `.env`
3. Pastikan PostgreSQL running

---

## Port Conflict

### Gejala:
Multiple services trying to use same port

### Solusi:
Edit `.env` dan ubah port:
```env
# Misalnya database di port 5433 instead of 5432
DATABASE_URL="postgresql://user:pass@localhost:5433/sig_panti?schema=public"
```

---

## 🆘 Masih Bermasalah?

1. Cek log error di terminal
2. Cek browser console (F12 → Console tab)
3. Cek Network tab untuk failed requests
4. Baca error message dengan teliti
5. Google error message spesifik

---

## 📊 Quick Diagnostic Commands

```bash
# Cek distribusi region panti
npm run check-region

# Test API response
curl http://localhost:3000/api/panti

# Test filter wilayah
curl "http://localhost:3000/api/panti?region=KOTA_TANGERANG"

# Cek database connection
npx prisma studio

# View logs
npm run dev
```

---

## 🎯 Before Presentation Checklist

```bash
# 1. Cek semua panti punya region
npm run check-region

# 2. Export data terbaru
npm run export:data

# 3. Test API
curl http://localhost:3000/api/panti

# 4. Test filter
# Buka browser: http://localhost:3000
# Test filter wilayah, tipe, dan radius

# 5. Test admin panel
# Login: http://localhost:3000/admin/login
# Test CRUD panti

# 6. Commit & push
git add .
git commit -m "Ready for presentation"
git push
```
