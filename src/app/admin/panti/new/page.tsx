"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type PantiType = "ORPHANAGE" | "NURSING_HOME";
type ResidentType = "INTERNAL" | "EXTERNAL";
type Region = "KABUPATEN_TANGERANG" | "KOTA_TANGERANG";

function parseCoordinate(input: string): number | null {
  const raw = input.trim();
  if (!raw) return null;

  // Decimal degrees (accept comma as decimal separator)
  const dec = Number(raw.replace(",", "."));
  if (Number.isFinite(dec)) return dec;

  // DMS format
  const m = raw
    .toUpperCase()
    .replace(/\s+/g, " ")
    .match(
      /(\d+(?:[.,]\d+)?)\s*(?:°|DEG)?\s*(\d+(?:[.,]\d+)?)?\s*(?:'|MIN)?\s*(\d+(?:[.,]\d+)?)?\s*(?:"|SEC)?\s*([NSEW])\s*$/,
    );
  if (!m) return null;

  const deg = Number(String(m[1]).replace(",", "."));
  const min = m[2] ? Number(String(m[2]).replace(",", ".")) : 0;
  const sec = m[3] ? Number(String(m[3]).replace(",", ".")) : 0;
  const hemi = m[4] as "N" | "S" | "E" | "W";

  if (![deg, min, sec].every((n) => Number.isFinite(n))) return null;
  const abs = deg + min / 60 + sec / 3600;
  const sign = hemi === "S" || hemi === "W" ? -1 : 1;
  return sign * abs;
}

export default function AdminNewPantiPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<PantiType>("ORPHANAGE");
  const [region, setRegion] = useState<Region | "">("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [residentCount, setResidentCount] = useState<string>("");
  const [residentType, setResidentType] = useState<ResidentType | "">("");
  
  // Photo options
  const [photoMethod, setPhotoMethod] = useState<"url" | "upload">("url");
  const [photoUrls, setPhotoUrls] = useState<string>("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  
  const [verified, setVerified] = useState(false);
  const [lat, setLat] = useState<string>("");
  const [lng, setLng] = useState<string>("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPhotos: string[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Convert to base64 or upload to server
      // For now, we'll create object URLs (temporary solution)
      // In production, you should upload to a proper storage service
      const reader = new FileReader();
      reader.onloadend = () => {
        newPhotos.push(reader.result as string);
        if (newPhotos.length === files.length) {
          setUploadedPhotos([...uploadedPhotos, ...newPhotos]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6">
          <Link className="text-sm text-blue-600 hover:text-blue-700 font-medium" href="/admin">
            ← Kembali ke Dashboard
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Tambah Data Panti
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Isi informasi lengkap tentang panti sosial yang akan ditambahkan.
          </p>
        </div>

        <form
          className="space-y-6 rounded-3xl bg-white p-8 shadow-xl ring-1 ring-gray-200"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            try {
              const latVal = lat.trim() ? parseCoordinate(lat) : null;
              const lngVal = lng.trim() ? parseCoordinate(lng) : null;

              if (lat.trim() && latVal == null) {
                setError("Format latitude tidak valid.");
                return;
              }
              if (lng.trim() && lngVal == null) {
                setError("Format longitude tidak valid.");
                return;
              }
              if ((latVal == null) !== (lngVal == null)) {
                setError("Latitude dan longitude harus diisi keduanya atau dikosongkan keduanya.");
                return;
              }

              let photoList: string[] = [];
              
              if (photoMethod === "url") {
                photoList = photoUrls
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean);
              } else {
                photoList = uploadedPhotos;
              }

              const body = {
                name,
                type,
                region: region || null,
                address,
                description: description.trim() || null,
                contactPhone: contactPhone.trim() || null,
                residentCount: residentCount.trim() ? Number(residentCount) : null,
                residentType: residentType || null,
                photoUrls: photoList,
                verified,
                lat: latVal,
                lng: lngVal,
              };

              const res = await fetch("/api/admin/panti", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(body),
              });

              const json = await res.json().catch(() => ({}));
              if (!res.ok) {
                setError(json?.error ?? "Gagal menyimpan data panti.");
                return;
              }

              router.push(`/admin/panti/${json.id}`);
            } catch {
              setError("Gagal menyimpan data panti.");
            } finally {
              setLoading(false);
            }
          }}
        >
          {/* Informasi Dasar */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Informasi Dasar
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-gray-700">
                  Nama Panti <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Panti Asuhan Al-Ikhsan"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Tipe Panti <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={type}
                  onChange={(e) => setType(e.target.value as PantiType)}
                >
                  <option value="ORPHANAGE">Panti Asuhan</option>
                  <option value="NURSING_HOME">Panti Jompo</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Wilayah <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={region}
                  onChange={(e) => setRegion(e.target.value as Region | "")}
                  required
                >
                  <option value="">Pilih Wilayah</option>
                  <option value="KABUPATEN_TANGERANG">Kabupaten Tangerang</option>
                  <option value="KOTA_TANGERANG">Kota Tangerang</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Tipe Penghuni
                </label>
                <select
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={residentType}
                  onChange={(e) => setResidentType(e.target.value as ResidentType | "")}
                >
                  <option value="">Pilih Tipe Penghuni</option>
                  <option value="INTERNAL">Internal (Tinggal di panti)</option>
                  <option value="EXTERNAL">Eksternal (Santunan dari luar)</option>
                </select>
                <p className="text-xs text-gray-500">
                  Internal: Anak/orang yang tinggal di panti. Eksternal: Yayasan mengambil anak dari luar untuk santunan.
                </p>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-gray-700">
                  Alamat Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="min-h-24 w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Contoh: Jl. Raya Serang KM 12, Tangerang"
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  className="min-h-32 w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ceritakan tentang panti ini, visi misi, sejarah, atau program yang dijalankan..."
                />
                <p className="text-xs text-gray-500">
                  Deskripsi akan ditampilkan di halaman detail panti untuk memberikan informasi lengkap kepada pengunjung.
                </p>
              </div>
            </div>
          </div>

          {/* Kapasitas & Penghuni */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Jumlah Penghuni
            </h2>
            <div className="grid grid-cols-1 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Jumlah Penghuni Saat Ini
                </label>
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={residentCount}
                  onChange={(e) => setResidentCount(e.target.value)}
                  type="number"
                  min="0"
                  placeholder="Contoh: 25"
                />
              </div>
            </div>
          </div>

          {/* Kontak */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Informasi Kontak
            </h2>
            <div className="grid grid-cols-1 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Nomor Telepon
                </label>
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Contoh: 021-1234567 atau 08123456789"
                />
              </div>
            </div>
          </div>

          {/* Lokasi */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Koordinat Lokasi
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Latitude
                </label>
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="Contoh: -6.178306"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Longitude
                </label>
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="Contoh: 106.630981"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Anda bisa mendapatkan koordinat dengan klik kanan pada Google Maps dan pilih koordinat.
            </p>
          </div>

          {/* Foto Panti */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Foto Panti
            </h2>
            
            {/* Photo Method Selection */}
            <div className="mb-4 flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="photoMethod"
                  value="url"
                  checked={photoMethod === "url"}
                  onChange={(e) => setPhotoMethod(e.target.value as "url" | "upload")}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">URL Foto</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="photoMethod"
                  value="upload"
                  checked={photoMethod === "upload"}
                  onChange={(e) => setPhotoMethod(e.target.value as "url" | "upload")}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">Upload Foto</span>
              </label>
            </div>

            {photoMethod === "url" ? (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  URL Foto (Satu URL per baris)
                </label>
                <textarea
                  className="min-h-32 w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 font-mono outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  value={photoUrls}
                  onChange={(e) => setPhotoUrls(e.target.value)}
                  placeholder="https://example.com/photo1.jpg&#10;https://example.com/photo2.jpg"
                />
                <p className="text-xs text-gray-500">
                  Masukkan URL gambar yang valid dan dapat diakses publik.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Upload Foto
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-gray-500">
                    Pilih satu atau beberapa gambar. Format: JPG, PNG, WEBP (Maks 5MB per file)
                  </p>
                </div>

                {/* Preview uploaded photos */}
                {uploadedPhotos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {uploadedPhotos.map((photo, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={photo}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-32 object-cover rounded-xl ring-2 ring-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Verifikasi */}
          <div>
            <label className="flex items-center gap-3 rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-all">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm font-semibold text-gray-700">
                Tandai sebagai Terverifikasi
              </span>
            </label>
            <p className="mt-2 text-xs text-gray-500">
              Data terverifikasi akan diberi badge khusus di halaman publik.
            </p>
          </div>

          {error ? (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-2 ring-red-200">
              <strong className="font-semibold">Error:</strong> {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Link
              href="/admin"
              className="rounded-xl border-2 border-gray-300 bg-white px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
            >
              Batal
            </Link>
            <button
              className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              type="submit"
              disabled={loading}
            >
              {loading ? "Menyimpan..." : "Simpan Data"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
