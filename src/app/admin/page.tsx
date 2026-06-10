import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/app/admin/_components/SignOutButton";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  const pantis = await prisma.panti.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      type: true,
      address: true,
      residentCount: true,
      verified: true,
      updatedAt: true,
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header with gradient */}
        <div className="mb-6 rounded-3xl bg-gradient-to-r from-blue-600 to-purple-600 p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="text-white">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">⚙️</span>
                <h1 className="text-3xl md:text-4xl font-bold">
                  Admin Dashboard
                </h1>
              </div>
              <p className="text-blue-100 flex items-center gap-2">
                <span>👤</span>
                <span>Selamat datang, <span className="font-semibold text-white">{session?.user?.email}</span></span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/admin/panti/new"
                className="group rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-600 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <span className="flex items-center gap-2">
                  <span className="text-lg">➕</span>
                  <span>Tambah Panti</span>
                </span>
              </Link>
              <SignOutButton />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Panti</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{pantis.length}</p>
              </div>
              <div className="text-4xl">🏢</div>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Terverifikasi</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {pantis.filter(p => p.verified).length}
                </p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Penghuni</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {pantis.reduce((sum, p) => sum + (p.residentCount ?? 0), 0)}
                </p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-gray-200">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <span>📋</span>
              <span>Daftar Panti</span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-gradient-to-r from-gray-100 to-blue-100 text-gray-700">
                <tr>
                  <th className="px-6 py-4 font-bold">Nama & Alamat</th>
                  <th className="px-6 py-4 font-bold">Tipe</th>
                  <th className="px-6 py-4 font-bold">Penghuni</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Terakhir Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pantis.map((p) => (
                  <tr key={p.id} className="group hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-200">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/panti/${p.id}`}
                        className="font-bold text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-1 text-xs text-gray-600 flex items-start gap-1">
                        <span>📍</span>
                        <span className="line-clamp-1">{p.address}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        p.type === "ORPHANAGE" 
                          ? "bg-blue-100 text-blue-700" 
                          : "bg-purple-100 text-purple-700"
                      }`}>
                        <span>{p.type === "ORPHANAGE" ? "🧒" : "👴"}</span>
                        <span>{p.type === "ORPHANAGE" ? "Panti Asuhan" : "Panti Jompo"}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900 font-semibold">
                        {p.residentCount ?? "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {p.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                          <span>✅</span>
                          <span>Terverifikasi</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
                          <span>⏳</span>
                          <span>Belum</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs">
                      {p.updatedAt.toLocaleDateString('id-ID', { 
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))}
                {pantis.length === 0 ? (
                  <tr>
                    <td className="px-6 py-12 text-center text-gray-600" colSpan={5}>
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-5xl">📦</span>
                        <div className="text-base font-medium">Belum ada data panti</div>
                        <div className="text-sm text-gray-500">Klik tombol "Tambah Panti" untuk membuat data pertama</div>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
