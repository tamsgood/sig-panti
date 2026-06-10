"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

type PantiType = "ORPHANAGE" | "NURSING_HOME";
type Region = "KABUPATEN_TANGERANG" | "KOTA_TANGERANG";

export type PantiListItem = {
  id: string;
  name: string;
  type: PantiType;
  region: Region | null;
  address: string;
  contactPhone: string | null;
  residentCount: number | null;
  residentType: "INTERNAL" | "EXTERNAL" | null;
  photoUrls: string[];
  verified: boolean;
  lat: number | null;
  lng: number | null;
  distanceM: number | null;
};

const LeafletMap = dynamic(() => import("./leaflet/LeafletMap"), {
  ssr: false,
});

function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

export function PantiMap() {
  const [items, setItems] = useState<PantiListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [routeToId, setRouteToId] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [type, setType] = useState<PantiType | "">("");
  const [region, setRegion] = useState<Region | "">("");
  // meters. When location is enabled, this radius is used as a proximity filter.
  const [radius, setRadius] = useState(50000);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  const queryUrl = useMemo(() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (type) sp.set("type", type);
    if (region) sp.set("region", region);
    if (userPos) {
      sp.set("lat", String(userPos.lat));
      sp.set("lng", String(userPos.lng));
      sp.set("radius", String(radius));
    }
    return `/api/panti?${sp.toString()}`;
  }, [q, radius, type, region, userPos]);

  const routeTo = useMemo(() => {
    if (!routeToId) return null;
    return items.find((i) => i.id === routeToId) ?? null;
  }, [items, routeToId]);

  useEffect(() => {
    let cancelled = false;
    
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const r = await fetch(queryUrl);
        if (!r.ok) throw new Error("Request failed");
        const json = await r.json();
        if (cancelled) return;
        setItems(json.items ?? []);
      } catch {
        if (cancelled) return;
        setError("Gagal memuat data. Silakan coba lagi.");
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    }
    
    loadData();
    
    return () => {
      cancelled = true;
    };
  }, [queryUrl]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[460px_1fr]">
      <div className="rounded-3xl bg-white/95 backdrop-blur-sm p-6 shadow-2xl ring-1 ring-white/20 hover:shadow-blue-200/50 transition-all duration-300">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Pencarian
              </h2>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Temukan lokasi panti terdekat dengan mudah
            </p>
          </div>
          <a
            href="/admin"
            className="group rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
          >
            Admin
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4">
          <div className="relative">
            <input
              className="w-full rounded-xl border-2 border-gray-300 bg-white pl-4 pr-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200"
              placeholder="Cari nama atau alamat panti..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border-2 border-gray-300 bg-white pl-4 pr-10 py-3 text-sm text-gray-900 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all duration-200 cursor-pointer"
                value={type}
                onChange={(e) => setType(e.target.value as PantiType | "")}
              >
                <option value="">Semua Tipe</option>
                <option value="ORPHANAGE">Panti Asuhan</option>
                <option value="NURSING_HOME">Panti Jompo</option>
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</span>
            </div>

            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border-2 border-gray-300 bg-white pl-4 pr-10 py-3 text-sm text-gray-900 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 transition-all duration-200 cursor-pointer"
                value={region}
                onChange={(e) => setRegion(e.target.value as Region | "")}
              >
                <option value="">Semua Wilayah</option>
                <option value="KABUPATEN_TANGERANG">Kabupaten Tangerang</option>
                <option value="KOTA_TANGERANG">Kota Tangerang</option>
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</span>
            </div>

            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border-2 border-gray-300 bg-white pl-4 pr-10 py-3 text-sm text-gray-900 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                disabled={!userPos}
                title={!userPos ? "Aktifkan lokasi untuk menggunakan radius" : undefined}
              >
                <option value={1000}>1 km</option>
                <option value={3000}>3 km</option>
                <option value={5000}>5 km</option>
                <option value={10000}>10 km</option>
                <option value={20000}>20 km</option>
                <option value={35000}>35 km</option>
                <option value={50000}>50 km</option>
                <option value={100000}>100 km</option>
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</span>
            </div>
          </div>

          <button
            className="group w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-green-600 hover:to-emerald-700 active:scale-[0.98] transition-all duration-200"
            onClick={() => {
              setError(null);
              if (!navigator.geolocation) {
                setError("Geolocation tidak didukung oleh browser Anda.");
                return;
              }
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  setUserPos({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                  });
                },
                () => setError("Izin lokasi ditolak. Aktifkan lokasi untuk fitur ini."),
                { enableHighAccuracy: true, timeout: 10000 },
              );
            }}
            type="button"
          >
            {userPos ? "Perbarui Lokasi Saya" : "Gunakan Lokasi Saya"}
          </button>

          {loading ? (
            <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700">
              <span className="font-medium">Memuat data...</span>
            </div>
          ) : null}
          {error ? (
            <div className="rounded-xl bg-gradient-to-r from-red-50 to-pink-50 px-4 py-3 text-sm text-red-700 ring-2 ring-red-200 shadow-sm">
              <div className="flex items-start gap-2">
                <span className="font-medium">{error}</span>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-base font-bold text-gray-800 flex items-center gap-2">
              <span>Hasil Pencarian</span>
            </div>
            <div className="rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-3 py-1 text-sm font-bold text-white shadow-md">
              {items.length}
            </div>
          </div>
          {routeTo ? (
            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-4 ring-2 ring-blue-200 shadow-md animate-pulse">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wide mb-1">
                    <span>Tujuan Rute</span>
                  </div>
                  <div className="truncate text-base font-bold text-gray-900">
                    {routeTo.name}
                  </div>
                  {!userPos ? (
                    <div className="mt-2 text-xs text-gray-600 flex items-start gap-1">
                      <span>Aktifkan lokasi untuk melihat rute</span>
                    </div>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-gray-700 shadow hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all duration-200"
                  onClick={() => setRouteToId(null)}
                >
                  ✕ Hapus
                </button>
              </div>
            </div>
          ) : null}
          <div className="max-h-[55vh] overflow-auto rounded-xl border-2 border-gray-200 bg-gray-50/50">
            {items.map((p) => (
              <div
                key={p.id}
                className="group border-b border-gray-200 last:border-0 bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200"
              >
                <a
                  href={`/panti/${p.id}`}
                  className="block p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2 mb-1">
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {p.name}
                          </div>
                          <div className="mt-1 line-clamp-2 text-xs text-gray-600 leading-relaxed">
                            {p.address}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                          <span>{p.type === "ORPHANAGE" ? "Panti Asuhan" : "Panti Jompo"}</span>
                        </span>
                        {typeof p.residentCount === "number" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
                            <span>{p.residentCount} penghuni</span>
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {typeof p.distanceM === "number" ? (
                      <div className="shrink-0 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-md">
                        {formatDistance(p.distanceM)}
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:shadow-lg hover:scale-105 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200"
                      disabled={
                        typeof p.lat !== "number" ||
                        typeof p.lng !== "number" ||
                        !userPos
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        setRouteToId(p.id);
                      }}
                      title={!userPos ? "Aktifkan lokasi untuk petunjuk arah" : undefined}
                    >
                      <span>Petunjuk Arah</span>
                    </button>
                    {(typeof p.lat !== "number" || typeof p.lng !== "number") ? (
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <span>Koordinat tidak tersedia</span>
                      </span>
                    ) : null}
                  </div>
                </a>
              </div>
            ))}
            {items.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-sm font-medium text-gray-600">
                  Tidak ada hasil ditemukan
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Coba ubah filter atau kata kunci pencarian
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-white/20 hover:shadow-purple-200/50 transition-all duration-300">
        <LeafletMap
          items={items}
          userPos={userPos}
          radius={radius}
          routeTo={routeTo}
          onRouteToChange={(id) => setRouteToId(id)}
        />
      </div>
    </div>
  );
}
