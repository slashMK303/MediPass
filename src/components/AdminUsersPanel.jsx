"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  Users,
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  UserX,
} from "lucide-react";

function formatDateId(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

export default function AdminUsersPanel({ adminEmail, currentAdminId }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchUsers() {
      try {
        const res = await fetch("/api/admin/users", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Gagal memuat daftar akun.");
          setLoading(false);
          return;
        }

        setUsers(Array.isArray(data.users) ? data.users : []);
        setLoading(false);
      } catch {
        if (!active) return;
        setError("Tidak dapat terhubung ke server.");
        setLoading(false);
      }
    }

    fetchUsers();
    return () => {
      active = false;
    };
  }, []);

  async function handleToggleActive(user) {
    const nextStatus = !user.isActive;
    const actionLabel = nextStatus ? "mengaktifkan" : "menonaktifkan";

    if (!window.confirm(`Apakah Anda yakin ingin ${actionLabel} akun ${user.email}?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setBusyUserId(user.id);

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          isActive: nextStatus,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal mengubah status akun.");
        setBusyUserId(null);
        return;
      }

      if (data.user) {
        setUsers((prev) =>
          prev.map((item) => (item.id === user.id ? data.user : item))
        );
      }
      setSuccess(data.message || "Status akun berhasil diperbarui.");
      setBusyUserId(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setBusyUserId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      // Full navigation agar seluruh state panel admin di memori Activity cache terhapus bersih
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <span className="block text-base font-bold text-slate-900 leading-none">
                MediPass Admin
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px] sm:max-w-xs">
                {adminEmail}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Users className="h-6 w-6 text-teal-700" />
            Manajemen Status Akun
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola status aktif akun pengguna MediPass.
          </p>
        </div>

        {/* Batasan Privasi Admin */}
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 flex items-start gap-3">
          <Lock className="h-5 w-5 text-sky-800 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-sky-900 leading-relaxed">
            <strong>Isolasi Privasi Medis:</strong> Peran Administrator hanya
            memiliki akses terhadap email, peran, dan status aktif akun. Data
            medis pribadi, kontak darurat, serta token QR pengguna tidak dapat
            diakses dari panel ini.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Memuat daftar akun...
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Belum ada akun terdaftar.
            </div>
          ) : (
            <>
              {/* Tampilan Kartu untuk Mobile (375px) */}
              <ul className="divide-y divide-slate-100 md:hidden">
                {users.map((user) => {
                  const isSelf = user.id === currentAdminId;
                  const isBusy = busyUserId === user.id;

                  return (
                    <li key={user.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {user.fullName || "Tanpa Nama"}
                          </p>
                          <p className="text-xs text-slate-500 break-all">
                            {user.email}
                          </p>
                        </div>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0 ${
                            user.role === "ADMIN"
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {user.isActive ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              <UserCheck className="h-3.5 w-3.5" />
                              Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                              <UserX className="h-3.5 w-3.5" />
                              Non-aktif
                            </span>
                          )}
                          <span className="text-xs text-slate-500">
                            {formatDateId(user.createdAt)}
                          </span>
                        </div>

                        {isSelf ? (
                          <span className="text-xs text-slate-400 italic">
                            Akun Anda
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(user)}
                            disabled={isBusy}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                              user.isActive
                                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {isBusy && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Tampilan Tabel untuk Desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Pengguna</th>
                      <th className="px-5 py-3.5">Peran</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Terdaftar</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {users.map((user) => {
                      const isSelf = user.id === currentAdminId;
                      const isBusy = busyUserId === user.id;

                      return (
                        <tr key={user.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              {user.fullName || "Tanpa Nama"}
                            </p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                user.role === "ADMIN"
                                  ? "bg-slate-900 text-white"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {user.isActive ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                <UserCheck className="h-3.5 w-3.5" />
                                Aktif
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                <UserX className="h-3.5 w-3.5" />
                                Non-aktif
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                            {formatDateId(user.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            {isSelf ? (
                              <span className="text-xs text-slate-400 italic">
                                Akun Anda
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleActive(user)}
                                disabled={isBusy}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                  user.isActive
                                    ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                    : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                }`}
                              >
                                {isBusy && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}
                                {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
