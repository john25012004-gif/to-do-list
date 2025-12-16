"use client";

import { SignedIn, UserButton } from "@clerk/nextjs";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow">
            <span className="text-white font-bold">TM</span>
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Task<span className="text-blue-600">Master</span>
          </span>
        </div>

        <SignedIn>
          <UserButton appearance={{ elements: { avatarBox: "w-9 h-9" } }} />
        </SignedIn>
      </div>
    </nav>
  );
}
