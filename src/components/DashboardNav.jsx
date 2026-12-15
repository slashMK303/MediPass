"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  HeartPulse,
  QrCode,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DashboardGuideDialog from "@/components/DashboardGuideDialog";

const USER_MENU_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/profil", label: "Profil", icon: User },
  { href: "/dashboard/medis", label: "Medis & Kontak", icon: HeartPulse },
  { href: "/dashboard/qr", label: "QR Saya", icon: QrCode },
];

const ADMIN_MENU_ITEM = {
  href: "/admin",
  label: "Kelola User",
  icon: Users,
  isAdmin: true,
};

export default function DashboardNav({ userEmail, role = "USER" }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const menuItems = useMemo(() => {
    if (role === "ADMIN") {
      return [...USER_MENU_ITEMS, ADMIN_MENU_ITEM];
    }
    return USER_MENU_ITEMS;
  }, [role]);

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
      // Full navigation agar seluruh state di memori Activity cache terhapus bersih
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }
  }

  return (
    <>
      {/* Topbar Mobile */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-card">
        <div className="px-4 h-16 flex items-center justify-between">
          <Link
            href={role === "ADMIN" ? "/admin" : "/dashboard"}
            className="flex items-center gap-2.5"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-bold tracking-tight text-foreground">
              MediPass
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <DashboardGuideDialog variant="mobile" />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="bg-card px-3 pb-4 pt-1 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-foreground/75 hover:bg-muted"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.isAdmin && (
                    <Badge
                      variant="secondary"
                      className="bg-[var(--color-surface-strong)] text-white text-[10px] px-1.5 py-0"
                    >
                      Admin
                    </Badge>
                  )}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 bg-muted/40 rounded-xl p-2 space-y-1">
              <p className="px-2.5 py-1 text-xs text-muted-foreground truncate">
                {userEmail}
              </p>
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive font-medium"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </Button>
            </div>
          </nav>
        )}
      </header>

      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-card">
        <div className="h-18 px-5 flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-foreground leading-none">
              MediPass
            </span>
            <span className="block text-[11px] text-muted-foreground mt-1">
              {role === "ADMIN" ? "Admin & Medis Pribadi" : "Dashboard Pribadi"}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground/75 hover:bg-muted"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.isAdmin && (
                  <Badge
                    variant="secondary"
                    className="bg-[var(--color-surface-strong)] text-white text-[10px] px-1.5 py-0"
                  >
                    Admin
                  </Badge>
                )}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-border/50">
            <DashboardGuideDialog variant="sidebar" />
          </div>
        </nav>

        <div className="p-3">
          <div className="rounded-xl bg-muted/60 px-3 py-2.5 mb-2 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Akun Aktif
              </p>
              {role === "ADMIN" && (
                <Badge
                  variant="secondary"
                  className="bg-[var(--color-surface-strong)] text-white text-[10px] px-1.5 py-0"
                >
                  ADMIN
                </Badge>
              )}
            </div>
            <p className="text-xs font-medium text-foreground truncate">
              {userEmail}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive font-semibold"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </Button>
        </div>
      </aside>
    </>
  );
}
