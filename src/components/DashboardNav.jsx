"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  HeartPulse,
  PhoneCall,
  QrCode,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

const MENU_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/profil", label: "Profil", icon: User },
  { href: "/dashboard/medis", label: "Medis", icon: HeartPulse },
  { href: "/dashboard/kontak", label: "Kontak", icon: PhoneCall },
  { href: "/dashboard/qr", label: "QR Saya", icon: QrCode },
];

export default function DashboardNav({ userEmail }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    return () => {
      setMobileOpen(false);
      setLoggingOut(false);
    };
  }, []);

  const isActive = (href) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      // Full navigation agar seluruh state medis di memori Activity cache terhapus bersih
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }
  }

  return (
    <>
      {/* Topbar Mobile */}
      <header className="no-print lg:hidden sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-bold text-slate-900">MediPass</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-200 bg-white px-3 py-3 space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-200">
              <p className="px-3 py-1 text-xs text-slate-500 truncate">
                {userEmail}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold text-slate-900 leading-none">
              MediPass
            </span>
            <span className="block text-[11px] text-slate-500 mt-0.5">
              Dashboard Pribadi
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <div className="px-3 py-2 mb-1">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Akun Aktif
            </p>
            <p className="text-xs font-medium text-slate-700 truncate mt-0.5">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
    </>
  );
}
