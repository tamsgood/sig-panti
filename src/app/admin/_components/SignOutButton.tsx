"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      className="group rounded-xl bg-white/20 backdrop-blur px-4 py-3 text-sm font-bold text-white ring-2 ring-white/30 hover:bg-white/30 hover:ring-white/50 active:scale-95 transition-all duration-200"
      onClick={() => signOut({ callbackUrl: "/" })}
      type="button"
    >
      <span className="flex items-center gap-2">
        <span className="text-lg group-hover:scale-110 transition-transform duration-200">🚪</span>
        <span>Keluar</span>
      </span>
    </button>
  );
}

