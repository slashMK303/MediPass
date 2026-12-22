"use client";

import { useEffect, useState } from "react";
import {
  PhoneCall,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Phone,
} from "lucide-react";
import { MAX_EMERGENCY_CONTACTS } from "@/lib/contactLimits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function EmergencyContactsPanel() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteContact, setConfirmDeleteContact] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");

  const limitReached = contacts.length >= MAX_EMERGENCY_CONTACTS;

  useEffect(() => {
    let active = true;

    async function fetchContacts() {
      try {
        const res = await fetch("/api/emergency-contacts", {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Gagal memuat kontak darurat.");
          setLoading(false);
          return;
        }
        setContacts(Array.isArray(data.contacts) ? data.contacts : []);
        setLoading(false);
      } catch {
        if (!active) return;
        setError("Tidak dapat terhubung ke server.");
        setLoading(false);
      }
    }

    fetchContacts();
    return () => {
      active = false;
      setError("");
      setSuccess("");
      setDialogOpen(false);
      setConfirmDeleteContact(null);
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setRelationship("");
    setPhone("");
    setDialogOpen(false);
  }

  function openAddDialog() {
    setError("");
    setSuccess("");
    setEditingId(null);
    setName("");
    setRelationship("");
    setPhone("");
    setDialogOpen(true);
  }

  function openEditDialog(contact) {
    setError("");
    setSuccess("");
    setEditingId(contact.id);
    setName(contact.name || "");
    setRelationship(contact.relationship || "");
    setPhone(contact.phone || "");
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const payload = {
      name: name.trim(),
      relationship: relationship.trim() || null,
      phone: phone.trim(),
    };

    try {
      const url = editingId
        ? `/api/emergency-contacts/${editingId}`
        : "/api/emergency-contacts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan kontak darurat.");
        setSubmitting(false);
        return;
      }

      if (editingId) {
        setContacts((prev) =>
          prev.map((item) => (item.id === editingId ? data.contact : item))
        );
      } else if (data.contact) {
        setContacts((prev) => [data.contact, ...prev]);
      }

      setSuccess(data.message || "Kontak darurat berhasil disimpan.");
      setSubmitting(false);
      resetForm();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete(event) {
    event.preventDefault();
    if (!confirmDeleteContact) return;
    const id = confirmDeleteContact.id;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      const res = await fetch(`/api/emergency-contacts/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Gagal menghapus kontak darurat.");
        setDeletingId(null);
        setConfirmDeleteContact(null);
        return;
      }

      setContacts((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        resetForm();
      }
      setSuccess(data.message || "Kontak darurat berhasil dihapus.");
      setDeletingId(null);
      setConfirmDeleteContact(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setDeletingId(null);
      setConfirmDeleteContact(null);
    }
  }

  return (
    <Card className="border-0 shadow-none gap-4 min-w-0">
      <CardHeader className="pb-0 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <CardTitle className="text-lg font-bold tracking-tight">
            Kontak Darurat
          </CardTitle>
          <CardDescription className="text-sm">
            {limitReached
              ? `Batas ${MAX_EMERGENCY_CONTACTS} kontak tercapai. Hapus kontak untuk menambah yang baru.`
              : `Tambahkan hingga ${MAX_EMERGENCY_CONTACTS} kontak keluarga atau kerabat.`}
          </CardDescription>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={loading || limitReached}
          onClick={openAddDialog}
          className="font-semibold w-full sm:w-auto shrink-0"
        >
          <Plus />
          Tambah Kontak
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 min-w-0">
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
          </div>
        ) : contacts.length === 0 ? (
          <Empty className="border-0 bg-muted/40 py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PhoneCall />
              </EmptyMedia>
              <EmptyTitle className="text-base font-semibold">
                Belum ada kontak darurat.
              </EmptyTitle>
              <EmptyDescription>
                Tambahkan nomor keluarga atau kerabat yang bisa dihubungi
                penolong saat kondisi darurat.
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
                Tambah kontak sekarang
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="space-y-2.5">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="rounded-xl bg-muted/40 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0 overflow-hidden"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-foreground [overflow-wrap:anywhere]">
                      {contact.name}
                    </h3>
                    {contact.relationship && (
                      <Badge
                        variant="secondary"
                        className="max-w-full whitespace-normal break-words text-left rounded-lg py-1 bg-card text-muted-foreground border-transparent font-medium"
                      >
                        {contact.relationship}
                      </Badge>
                    )}
                  </div>
                  <p className="inline-flex flex-wrap items-center gap-1.5 text-sm font-semibold font-mono tabular-nums text-primary break-all">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    {contact.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditDialog(contact)}
                  >
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDeleteContact(contact)}
                    disabled={deletingId === contact.id}
                    className="bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive"
                  >
                    {deletingId === contact.id ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Trash2 />
                    )}
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Dialog Tambah / Edit Kontak Darurat */}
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
              {editingId ? "Edit Kontak Darurat" : "Tambah Kontak Darurat"}
            </DialogTitle>
            <DialogDescription>
              Masukkan nama, hubungan keluarga, dan nomor telepon aktif.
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
              <Label htmlFor="contact-name">
                Nama Lengkap <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contact-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Siti Aminah"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-rel">Hubungan</Label>
              <Input
                id="contact-rel"
                type="text"
                maxLength={60}
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="Contoh: Istri / Orang Tua"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-phone">
                Nomor Telepon <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contact-phone"
                type="tel"
                required
                minLength={6}
                maxLength={25}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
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
                {editingId ? "Simpan Perubahan" : "Simpan Kontak"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus */}
      <AlertDialog
        open={Boolean(confirmDeleteContact)}
        onOpenChange={(open) => {
          if (!open && !deletingId) {
            setConfirmDeleteContact(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kontak Darurat?</AlertDialogTitle>
            <AlertDialogDescription>
              Kontak{" "}
              <strong className="text-foreground">
                {confirmDeleteContact?.name}
              </strong>{" "}
              ({confirmDeleteContact?.phone}) akan dihapus dari daftar kontak
              darurat Anda.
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
