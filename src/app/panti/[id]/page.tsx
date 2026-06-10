import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function PantiDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: "ORPHANAGE" | "NURSING_HOME";
      region: "KABUPATEN_TANGERANG" | "KOTA_TANGERANG" | null;
      address: string;
      description: string | null;
      contact_phone: string | null;
      resident_count: number | null;
      resident_type: "INTERNAL" | "EXTERNAL" | null;
      photo_urls: any;
      verified: boolean;
      created_at: Date;
      updated_at: Date;
      lat: number | null;
      lng: number | null;
    }>
  >`
    SELECT
      id,
      name,
      type,
      region,
      address,
      description,
      "contactPhone" as contact_phone,
      "residentCount" as resident_count,
      "residentType" as resident_type,
      "photoUrls" as photo_urls,
      verified,
      "createdAt" as created_at,
      "updatedAt" as updated_at,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_Y((geom::geometry)) END as lat,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_X((geom::geometry)) END as lng
    FROM panti
    WHERE id = ${id}
    LIMIT 1;
  `;

  const p = rows[0];
  if (!p) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="mx-auto w-full max-w-4xl">
          <div className="rounded-3xl bg-white p-12 shadow-2xl text-center">
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Data Tidak Ditemukan</h1>
            <p className="mt-2 text-gray-600">Panti yang Anda cari tidak ada dalam database.</p>
            <Link 
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200" 
              href="/"
            >
              <span>←</span>
              <span>Kembali ke Peta</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const photos: string[] = Array.isArray(p.photo_urls) ? p.photo_urls : [];
  const gmaps =
    typeof p.lat === "number" && typeof p.lng === "number"
      ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`
      : null;

  const typeLabel = p.type === "ORPHANAGE" ? "Panti Asuhan" : "Panti Jompo";
  const regionLabel = p.region === "KABUPATEN_TANGERANG" 
    ? "Kabupaten Tangerang" 
    : p.region === "KOTA_TANGERANG"
    ? "Kota Tangerang"
    : null;
  const residentTypeLabel = p.resident_type === "INTERNAL" 
    ? "Penghuni Tinggal di Panti" 
    : p.resident_type === "EXTERNAL"
    ? "Santunan untuk Anak dari Luar"
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Link 
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors" 
            href="/"
          >
            <span>←</span>
            <span>Kembali ke Peta</span>
          </Link>
        </div>

        {/* Hero Card */}
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-purple-600 p-8 md:p-12 shadow-2xl text-white mb-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-bold">
                      {typeLabel}
                    </span>
                    {regionLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-3 py-1 text-xs font-bold">
                        {regionLabel}
                      </span>
                    )}
                    {p.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-500/90 px-3 py-1 text-xs font-bold">
                        <span>✓</span>
                        <span>Terverifikasi</span>
                      </span>
                    )}
                  </div>
                  <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
                    {p.name}
                  </h1>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2 text-blue-100">
                <p className="text-lg">{p.address}</p>
              </div>
            </div>
            {gmaps && (
              <a
                className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
                href={gmaps}
                target="_blank"
                rel="noreferrer"
              >
                Petunjuk Arah
              </a>
            )}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tentang Panti */}
            {p.description && (
              <div className="rounded-3xl bg-white p-6 md:p-8 shadow-xl ring-1 ring-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Tentang {typeLabel}
                </h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {p.description}
                </p>
              </div>
            )}

            {/* Statistik & Informasi Umum */}
            {(p.resident_count !== null || residentTypeLabel) && (
              <div className="rounded-3xl bg-white p-6 md:p-8 shadow-xl ring-1 ring-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Informasi Penghuni
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  {p.resident_count !== null && (
                    <div className="rounded-xl bg-gradient-to-br from-purple-50 to-blue-50 p-5 ring-2 ring-purple-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-purple-600 mb-1">
                            Jumlah Penghuni
                          </div>
                          <div className="text-3xl font-bold text-purple-900">
                            {p.resident_count}
                          </div>
                          <div className="text-xs text-purple-600 mt-1">
                            orang
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {residentTypeLabel && (
                    <div className="rounded-xl bg-gradient-to-br from-cyan-50 to-blue-50 p-5 ring-2 ring-cyan-200">
                      <div className="text-sm font-medium text-cyan-600 mb-2">
                        Tipe Penghuni
                      </div>
                      <div className="text-base font-bold text-cyan-900">
                        {residentTypeLabel}
                      </div>
                      <div className="text-xs text-cyan-600 mt-2">
                        {p.resident_type === "INTERNAL" 
                          ? "Anak-anak atau orang yang tinggal dan diasuh di panti ini"
                          : "Yayasan memberikan santunan kepada anak-anak dari luar panti"}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Foto Lokasi */}
            {photos.length > 0 && (
              <div className="rounded-3xl bg-white p-6 md:p-8 shadow-xl ring-1 ring-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Galeri Foto
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {photos.map((url, idx) => (
                    <a 
                      key={url} 
                      href={url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="group relative aspect-square overflow-hidden rounded-xl ring-2 ring-gray-200 hover:ring-4 hover:ring-blue-400 transition-all duration-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Foto ${idx + 1}`}
                        className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="absolute bottom-2 left-2 text-white text-xs font-bold">
                          Lihat Foto
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Contact & Quick Info */}
          <div className="space-y-6">
            {/* Kontak */}
            <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Kontak
              </h2>
              <div className="space-y-3">
                {p.contact_phone ? (
                  <a
                    href={`tel:${p.contact_phone}`}
                    className="block rounded-xl bg-blue-50 p-4 ring-2 ring-blue-200 hover:bg-blue-100 hover:ring-blue-300 transition-all duration-200"
                  >
                    <div className="text-xs font-medium text-blue-600 mb-1">
                      Nomor Telepon
                    </div>
                    <div className="text-sm font-bold text-blue-900">
                      {p.contact_phone}
                    </div>
                  </a>
                ) : (
                  <div className="rounded-xl bg-gray-50 p-4 ring-2 ring-gray-200 text-center">
                    <div className="text-xs text-gray-600 mt-2">
                      Informasi kontak belum tersedia
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Koordinat */}
            {p.lat !== null && p.lng !== null && (
              <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Lokasi
                </h2>
                <div className="space-y-3">
                  <div className="rounded-xl bg-gray-50 p-4 ring-2 ring-gray-200">
                    <div className="text-xs font-medium text-gray-600 mb-2">
                      Koordinat
                    </div>
                    <div className="text-xs font-mono text-gray-900">
                      <div>Lat: {p.lat.toFixed(6)}</div>
                      <div>Lng: {p.lng.toFixed(6)}</div>
                    </div>
                  </div>
                  {gmaps && (
                    <a
                      href={gmaps}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-center text-sm font-bold text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      Buka di Google Maps
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Info Tambahan */}
            <div className="rounded-3xl bg-gradient-to-br from-gray-50 to-blue-50 p-6 shadow-xl ring-1 ring-gray-200">
              <h2 className="text-sm font-bold text-gray-700 mb-3">
                Informasi
              </h2>
              <div className="space-y-2 text-xs text-gray-600">
                <div>
                  <span className="font-medium">Ditambahkan:</span>{" "}
                  {new Date(p.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <div>
                  <span className="font-medium">Terakhir update:</span>{" "}
                  {new Date(p.updated_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
