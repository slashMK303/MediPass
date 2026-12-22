"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  Activity,
  Pill,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

const TABS = [
  {
    key: "ALLERGY",
    label: "Alergi",
    icon: ShieldAlert,
    titlePlaceholder: "Contoh: Alergi Penisilin / Kacang",
    statusPlaceholder: "Contoh: Berat / Sedang / Ringan",
    descPlaceholder: "Reaksi yang muncul atau catatan penting saat darurat",
    emptyText: "Belum ada catatan alergi yang ditambahkan.",
  },
  {
    key: "CONDITION",
    label: "Riwayat Kondisi",
    icon: Activity,
    titlePlaceholder: "Contoh: Asma / Hipertensi / Diabetes Tipe 2",
    statusPlaceholder: "Contoh: Terkontrol / Dalam Pemantauan",
    descPlaceholder: "Catatan riwayat kondisi, pemicu, atau tindakan darurat",
    emptyText: "Belum ada riwayat kondisi medis yang ditambahkan.",
  },
  {
    key: "MEDICATION",
    label: "Obat Rutin",
    icon: Pill,
    titlePlaceholder: "Contoh: Salbutamol Inhaler / Metformin 500mg",
    statusPlaceholder: "Contoh: Rutin Harian / Saat Sesak",
    descPlaceholder: "Dosis, frekuensi konsumsi, atau aturan pakai",
    emptyText: "Belum ada daftar obat rutin yang ditambahkan.",
  },
];

function toDateInputValue(isoDate) {
  if (!isoDate) return "";
  try {
    return new Date(isoDate).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return null;
  try {
    return new Date(isoDate).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

export default function MedicalRecordsPanel() {
  const [activeTab, setActiveTab] = useState("ALLERGY");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteRecord, setConfirmDeleteRecord] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [recordedAt, setRecordedAt] = useState("");
  const [description, setDescription] = useState("");

  const currentTabConfig = useMemo(
    () => TABS.find((t) => t.key === activeTab) || TABS[0],
    [activeTab]
  );

  const filteredRecords = useMemo(
    () => records.filter((r) => r.category === activeTab),
    [records, activeTab]
  );

  useEffect(() => {
    let active = true;

    async function fetchRecords() {
      try {
        const res = await fetch("/api/medical-records", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Gagal memuat data medis.");
          setLoading(false);
          return;
        }
        setRecords(Array.isArray(data.records) ? data.records : []);
        setLoading(false);
      } catch {
        if (!active) return;
        setError("Tidak dapat terhubung ke server.");
        setLoading(false);
      }
    }

    fetchRecords();
    return () => {
      active = false;
      setError("");
      setSuccess("");
      setDialogOpen(false);
      setConfirmDeleteRecord(null);
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setStatus("");
    setRecordedAt("");
    setDescription("");
    setDialogOpen(false);
  }

  function openAddDialog() {
    setError("");
    setSuccess("");
    setEditingId(null);
    setTitle("");
    setStatus("");
    setRecordedAt("");
    setDescription("");
    setDialogOpen(true);
  }

  function openEditDialog(record) {
    setError("");
    setSuccess("");
    setEditingId(record.id);
    setTitle(record.title || "");
    setStatus(record.status || "");
    setRecordedAt(toDateInputValue(record.recordedAt));
    setDescription(record.description || "");
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const payload = {
      category: activeTab,
      title: title.trim(),
      status: status.trim() || null,
      recordedAt: recordedAt || null,
      description: description.trim() || null,
    };

    try {
      const url = editingId
        ? `/api/medical-records/${editingId}`
        : "/api/medical-records";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan data medis.");
        setSubmitting(false);
        return;
      }

      if (editingId) {
        setRecords((prev) =>
          prev.map((item) => (item.id === editingId ? data.record : item))
        );
      } else if (data.record) {
        setRecords((prev) => [data.record, ...prev]);
      }

      setSuccess(data.message || "Data medis berhasil disimpan.");
      setSubmitting(false);
      resetForm();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete(event) {
    event.preventDefault();
    if (!confirmDeleteRecord) return;
    const id = confirmDeleteRecord.id;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      const res = await fetch(`/api/medical-records/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Gagal menghapus catatan medis.");
        setDeletingId(null);
        setConfirmDeleteRecord(null);
        return;
      }

      setRecords((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        resetForm();
      }
      setSuccess(data.message || "Catatan medis berhasil dihapus.");
      setDeletingId(null);
      setConfirmDeleteRecord(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setDeletingId(null);
      setConfirmDeleteRecord(null);
    }
  }

  const CurrentIcon = currentTabConfig.icon;

  return (
    <Card className="border-0 shadow-none gap-4 min-w-0">
      <CardHeader className="pb-0 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <CardTitle className="text-lg font-bold tracking-tight">
            Informasi Medis
          </CardTitle>
          <CardDescription className="text-sm">
            Alergi, riwayat kondisi medis, dan obat rutin Anda.
          </CardDescription>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={openAddDialog}
          className="font-semibold w-full sm:w-auto shrink-0"
        >
          <Plus />
          Tambah {currentTabConfig.label}
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 min-w-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            setActiveTab(value);
            resetForm();
            setError("");
            setSuccess("");
          }}
        >
          <TabsList className="bg-muted/60 p-1 group-data-[orientation=horizontal]/tabs:h-auto w-full sm:w-fit flex-wrap justify-start gap-1 rounded-xl">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const count = records.filter((r) => r.category === tab.key).length;
              return (
                <TabsTrigger
                  key={tab.key}
                  value={tab.key}
                  className="flex-none h-auto rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  <Icon />
                  <span>{tab.label}</span>
                  <Badge
                    variant="secondary"
                    className="ml-1 font-mono tabular-nums text-[11px] bg-black/10 text-current border-transparent"
                  >
                    {count}
                  </Badge>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        {error && !dialogOpen && (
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

        {loading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <Empty className="border-0 bg-muted/40 py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CurrentIcon />
              </EmptyMedia>
              <EmptyTitle className="text-base font-semibold">
                {currentTabConfig.emptyText}
              </EmptyTitle>
              <EmptyDescription>
                Tambahkan catatan {currentTabConfig.label.toLowerCase()} untuk
                rujukan cepat saat darurat.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={openAddDialog}
                className="font-semibold"
              >
                <Plus />
                Tambah sekarang
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="space-y-2.5">
            {filteredRecords.map((record) => {
              const dateLabel = formatDisplayDate(record.recordedAt);
              return (
                <div
                  key={record.id}
                  className="rounded-xl bg-muted/40 p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 min-w-0 overflow-hidden"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-foreground [overflow-wrap:anywhere]">
                        {record.title}
                      </h3>
                      {record.status && (
                        <Badge
                          variant="secondary"
                          className="max-w-full whitespace-normal break-words text-left rounded-lg py-1 bg-primary/10 text-primary border-transparent font-medium"
                        >
                          {record.status}
                        </Badge>
                      )}
                      {dateLabel && (
                        <span className="text-xs font-mono tabular-nums text-muted-foreground">
                          • {dateLabel}
                        </span>
                      )}
                    </div>
                    {record.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground whitespace-pre-line break-words leading-relaxed">
                        {record.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditDialog(record)}
                    >
                      <Pencil />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDeleteRecord(record)}
                      disabled={deletingId === record.id}
                      className="bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive"
                    >
                      {deletingId === record.id ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Trash2 />
                      )}
                      Hapus
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {/* Dialog Tambah / Edit Catatan Medis */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open && !submitting) {
            resetForm();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId
                ? `Edit ${currentTabConfig.label}`
                : `Tambah ${currentTabConfig.label}`}
            </DialogTitle>
            <DialogDescription>
              Lengkapi detail {currentTabConfig.label.toLowerCase()} di bawah ini.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive" className="border-0 bg-destructive/10">
                <AlertCircle />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="med-title">
                Nama / Judul <span className="text-destructive">*</span>
              </Label>
              <Input
                id="med-title"
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={currentTabConfig.titlePlaceholder}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="med-status">Tingkat / Status</Label>
                <Input
                  id="med-status"
                  type="text"
                  maxLength={80}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  placeholder={currentTabConfig.statusPlaceholder}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="med-date">Tanggal Dicatat / Mulai</Label>
                <Input
                  id="med-date"
                  type="date"
                  value={recordedAt}
                  onChange={(e) => setRecordedAt(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="med-desc">Keterangan Tambahan</Label>
              <Textarea
                id="med-desc"
                rows={3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={currentTabConfig.descPlaceholder}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
                disabled={submitting}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submitting} className="font-semibold">
                {submitting && <Loader2 className="animate-spin" />}
                {editingId ? "Simpan Perubahan" : "Simpan Catatan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus */}
      <AlertDialog
        open={Boolean(confirmDeleteRecord)}
        onOpenChange={(open) => {
          if (!open && !deletingId) {
            setConfirmDeleteRecord(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Catatan Medis?</AlertDialogTitle>
            <AlertDialogDescription>
              Catatan{" "}
              <strong className="text-foreground">
                {confirmDeleteRecord?.title}
              </strong>{" "}
              akan dihapus permanen dari daftar informasi medis Anda.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={Boolean(deletingId)}
            >
              {deletingId && <Loader2 className="animate-spin" />}
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
