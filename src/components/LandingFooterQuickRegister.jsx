"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LandingFooterQuickRegister() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();
    const target = trimmed
      ? `/register?email=${encodeURIComponent(trimmed)}`
      : "/register";
    router.push(target);
  }

  return (
    <div className="pt-1 space-y-2.5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-primary)]/60">
        Buat Kartu Darurat Gratis
      </p>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-md"
      >
        <label htmlFor="footer-quick-email" className="sr-only">
          Alamat email Anda
        </label>
        <input
          id="footer-quick-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Alamat email Anda"
          autoComplete="email"
          className="mp-focus-ring min-w-0 flex-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-primary)]/45 transition-colors duration-[var(--motion-duration-instant)]"
        />
        <button
          type="submit"
          className="mp-btn-primary mp-focus-ring shrink-0 px-4 py-2.5 text-sm font-bold cursor-pointer"
        >
          Daftar Gratis
        </button>
      </form>
    </div>
  );
}
