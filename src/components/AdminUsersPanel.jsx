"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Users,
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  UserX,
  Search,
} from "lucide-react";
import DashboardNav from "@/components/DashboardNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
  const [confirmTargetUser, setConfirmTargetUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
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
      setConfirmTargetUser(null);
    };
  }, []);

  const stats = useMemo(() => {
    const total = users.length;
    const activeCount = users.filter((u) => u.isActive).length;
    const inactiveCount = total - activeCount;
    const adminCount = users.filter((u) => u.role === "ADMIN").length;
    return [
      {
        label: "Total Akun",
        value: total,
        icon: Users,
        accent: "bg-muted text-foreground",
        valueClass: "text-foreground",
      },
      {
        label: "Akun Aktif",
        value: activeCount,
        icon: UserCheck,
        accent: "bg-primary/10 text-primary",
        valueClass: "text-primary",
      },
      {
        label: "Non-aktif",
        value: inactiveCount,
        icon: UserX,
        accent: "bg-destructive/10 text-destructive",
        valueClass: "text-destructive",
      },
      {
        label: "Administrator",
        value: adminCount,
        icon: ShieldCheck,
        accent: "bg-[var(--color-surface-strong)] text-white",
        valueClass: "text-foreground",
      },
    ];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && u.isActive) ||
        (statusFilter === "INACTIVE" && !u.isActive);

      if (!matchesStatus) return false;
      if (!q) return true;

      const nameMatch = (u.fullName || "").toLowerCase().includes(q);
      const emailMatch = (u.email || "").toLowerCase().includes(q);
      return nameMatch || emailMatch;
    });
  }, [users, searchQuery, statusFilter]);

  async function handleConfirmToggleActive(event) {
    event.preventDefault();
    if (!confirmTargetUser) return;

    const user = confirmTargetUser;
    const nextStatus = !user.isActive;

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
        setConfirmTargetUser(null);
        return;
      }

      if (data.user) {
        setUsers((prev) =>
          prev.map((item) => (item.id === user.id ? data.user : item))
        );
      }
      setSuccess(data.message || "Status akun berhasil diperbarui.");
      setBusyUserId(null);
      setConfirmTargetUser(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setBusyUserId(null);
      setConfirmTargetUser(null);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-raised)]">
      <DashboardNav userEmail={adminEmail} role="ADMIN" />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
          <header className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Panel Administrator
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Kelola User
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola status aktif akun pengguna MediPass.
            </p>
          </header>

          {/* 4 Kartu Statistik Akun */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loading ? (
              <>
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
              </>
            ) : (
              stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="border-0 shadow-none">
                    <CardContent className="pt-1 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.label}
                        </p>
                        <p
                          className={`mt-1 text-3xl font-bold font-mono tabular-nums tracking-tight ${stat.valueClass}`}
                        >
                          {stat.value}
                        </p>
                      </div>
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${stat.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          {/* Batasan Privasi Admin */}
          <Alert className="border-0 bg-sky-50/90 text-sky-900">
            <Lock className="h-4 w-4 text-sky-800" />
            <AlertDescription className="text-xs sm:text-sm text-sky-900 leading-relaxed">
              <span>
                <strong className="font-semibold">Isolasi Privasi Medis:</strong>{" "}
                Dari panel ini Administrator hanya dapat melihat identitas akun
                minimal dan status aktif pengguna. Data medis pribadi, kontak
                darurat, serta token QR pengguna lain tidak pernah ditampilkan.
              </span>
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive" className="border-0 bg-destructive/10">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert role="status" className="border-0 bg-primary/10 text-primary">
              <CheckCircle2 className="text-primary" />
              <AlertDescription className="text-primary font-medium">
                {success}
              </AlertDescription>
            </Alert>
          )}

          <Card className="border-0 shadow-none overflow-hidden py-0">
            <CardHeader className="px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-base font-bold tracking-tight">
                Daftar Akun Terdaftar
              </CardTitle>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama atau email..."
                    aria-label="Cari nama atau email pengguna"
                    className="h-9 pl-9 rounded-lg border border-border/80 bg-card shadow-none"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger
                    aria-label="Filter status akun"
                    className="h-9 w-full sm:w-40 rounded-lg border border-border/80 bg-card shadow-none"
                  >
                    <SelectValue placeholder="Semua Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Status</SelectItem>
                    <SelectItem value="ACTIVE">Hanya Aktif</SelectItem>
                    <SelectItem value="INACTIVE">Hanya Non-aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            {loading ? (
              <CardContent className="px-6 pb-6 space-y-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </CardContent>
            ) : filteredUsers.length === 0 ? (
              <CardContent className="px-6 pb-6">
                <Empty className="border-0 bg-muted/40 py-10">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Users />
                    </EmptyMedia>
                    <EmptyTitle className="text-base font-semibold">
                      {users.length === 0
                        ? "Belum ada akun terdaftar."
                        : "Tidak ada akun yang cocok dengan filter."}
                    </EmptyTitle>
                    {users.length > 0 && (
                      <EmptyDescription>
                        Ubah kata kunci pencarian atau pilih filter status
                        lainnya.
                      </EmptyDescription>
                    )}
                  </EmptyHeader>
                </Empty>
              </CardContent>
            ) : (
              <>
                {/* Tampilan Kartu untuk Mobile */}
                <ul className="divide-y divide-border/40 md:hidden">
                  {filteredUsers.map((user) => {
                    const isSelf = user.id === currentAdminId;
                    const isBusy = busyUserId === user.id;

                    return (
                      <li key={user.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-foreground truncate">
                              {user.fullName || "Tanpa Nama"}
                            </p>
                            <p className="text-xs text-muted-foreground break-all">
                              {user.email}
                            </p>
                          </div>
                          <Badge
                            variant={user.role === "ADMIN" ? "default" : "secondary"}
                            className={
                              user.role === "ADMIN"
                                ? "bg-[var(--color-surface-strong)] text-white shrink-0"
                                : "shrink-0"
                            }
                          >
                            {user.role}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {user.isActive ? (
                              <Badge
                                variant="secondary"
                                className="bg-primary/10 text-primary border-transparent font-semibold"
                              >
                                <UserCheck />
                                Aktif
                              </Badge>
                            ) : (
                              <Badge
                                variant="secondary"
                                className="bg-destructive/10 text-destructive border-transparent font-semibold"
                              >
                                <UserX />
                                Non-aktif
                              </Badge>
                            )}
                            <span className="text-xs font-mono tabular-nums text-muted-foreground">
                              {formatDateId(user.createdAt)}
                            </span>
                          </div>

                          {isSelf ? (
                            <span className="text-xs text-muted-foreground italic">
                              Akun Anda
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmTargetUser(user)}
                              disabled={isBusy}
                              className={
                                user.isActive
                                  ? "bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive font-semibold"
                                  : "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-semibold"
                              }
                            >
                              {isBusy && <Loader2 className="animate-spin" />}
                              {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                            </Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Tampilan Tabel shadcn untuk Desktop */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 bg-muted/40 hover:bg-muted/40">
                        <TableHead className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Pengguna
                        </TableHead>
                        <TableHead className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Peran
                        </TableHead>
                        <TableHead className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Status
                        </TableHead>
                        <TableHead className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Terdaftar
                        </TableHead>
                        <TableHead className="px-6 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Aksi
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => {
                        const isSelf = user.id === currentAdminId;
                        const isBusy = busyUserId === user.id;

                        return (
                          <TableRow
                            key={user.id}
                            className="border-border/40 hover:bg-muted/30"
                          >
                            <TableCell className="px-6 py-4">
                              <p className="font-bold text-foreground">
                                {user.fullName || "Tanpa Nama"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">
                              <Badge
                                variant={
                                  user.role === "ADMIN" ? "default" : "secondary"
                                }
                                className={
                                  user.role === "ADMIN"
                                    ? "bg-[var(--color-surface-strong)] text-white"
                                    : ""
                                }
                              >
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">
                              {user.isActive ? (
                                <Badge
                                  variant="secondary"
                                  className="bg-primary/10 text-primary border-transparent font-semibold"
                                >
                                  <UserCheck />
                                  Aktif
                                </Badge>
                              ) : (
                                <Badge
                                  variant="secondary"
                                  className="bg-destructive/10 text-destructive border-transparent font-semibold"
                                >
                                  <UserX />
                                  Non-aktif
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="px-6 py-4 text-xs font-mono tabular-nums text-muted-foreground whitespace-nowrap">
                              {formatDateId(user.createdAt)}
                            </TableCell>
                            <TableCell className="px-6 py-4 text-right whitespace-nowrap">
                              {isSelf ? (
                                <span className="text-xs text-muted-foreground italic">
                                  Akun Anda
                                </span>
                              ) : (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setConfirmTargetUser(user)}
                                  disabled={isBusy}
                                  className={
                                    user.isActive
                                      ? "bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive font-semibold"
                                      : "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-semibold"
                                  }
                                >
                                  {isBusy && <Loader2 className="animate-spin" />}
                                  {user.isActive ? "Nonaktifkan" : "Aktifkan"}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </Card>
        </main>
      </div>

      {/* Dialog Konfirmasi Aktivasi/Nonaktifkan Akun shadcn AlertDialog */}
      <AlertDialog
        open={Boolean(confirmTargetUser)}
        onOpenChange={(open) => {
          if (!open && !busyUserId) {
            setConfirmTargetUser(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmTargetUser?.isActive
                ? "Nonaktifkan Akun Pengguna?"
                : "Aktifkan Akun Pengguna?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmTargetUser?.isActive ? (
                <>
                  Akun{" "}
                  <strong className="text-foreground">
                    {confirmTargetUser?.email}
                  </strong>{" "}
                  akan dinonaktifkan dan tidak dapat masuk ke sistem sampai
                  diaktifkan kembali.
                </>
              ) : (
                <>
                  Akun{" "}
                  <strong className="text-foreground">
                    {confirmTargetUser?.email}
                  </strong>{" "}
                  akan diaktifkan kembali agar pengguna dapat masuk ke sistem.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busyUserId)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              variant={confirmTargetUser?.isActive ? "destructive" : "default"}
              onClick={handleConfirmToggleActive}
              disabled={Boolean(busyUserId)}
            >
              {busyUserId && <Loader2 className="animate-spin" />}
              {confirmTargetUser?.isActive ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
