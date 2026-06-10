"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-1 items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 p-6">
      <div className="w-full max-w-md">
        {/* Decorative circles */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-white/10 rounded-full blur-2xl animate-pulse"></div>
        
        <div className="relative rounded-3xl bg-white/95 backdrop-blur-xl p-8 shadow-2xl ring-1 ring-white/20">
          {/* Logo/Icon */}
          <div className="flex justify-center mb-6">
            <div className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 p-4 shadow-lg">
              <span className="text-4xl">🔐</span>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Admin Login
          </h1>
          <p className="text-center text-sm text-gray-600 mb-8">
            Masuk untuk mengelola data panti sosial
          </p>

          <form
            className="space-y-5"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setLoading(true);
              try {
                const res = await signIn("credentials", {
                  email,
                  password,
                  redirect: false,
                  callbackUrl,
                });

                if (!res || res.error) {
                  setError("Email atau password salah. Silakan coba lagi.");
                  return;
                }

                router.push(res.url ?? "/admin");
              } finally {
                setLoading(false);
              }
            }}
          >
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <span>📧</span>
                <span>Email</span>
              </label>
              <div className="relative">
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                  type="email"
                  placeholder="admin@panti.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <span>🔑</span>
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 transition-all duration-200"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-xl bg-gradient-to-r from-red-50 to-pink-50 px-4 py-3 text-sm text-red-700 ring-2 ring-red-200 shadow-sm animate-shake">
                <div className="flex items-start gap-2">
                  <span className="text-base shrink-0">⚠️</span>
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            ) : null}

            <button
              className="group w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-purple-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
              type="submit"
              disabled={loading}
            >
              <span className="flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <span className="animate-spin text-lg">⏳</span>
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span className="text-lg group-hover:scale-110 transition-transform duration-200">🚀</span>
                    <span>Masuk</span>
                  </>
                )}
              </span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <a 
              href="/"
              className="text-sm text-gray-600 hover:text-blue-600 transition-colors inline-flex items-center gap-1"
            >
              <span>←</span>
              <span>Kembali ke beranda</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

