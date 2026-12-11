"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
  QrCode,
  ArrowRight,
  Droplets,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = ["Laki-laki", "Perempuan", "Lainnya"];
const NONE_VALUE = "__NONE__";

const FIELD_SURFACE_CLASS =
  "rounded-lg border border-border/80 bg-card shadow-none hover:border-primary/50 hover:bg-muted/25 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-destructive/20 transition-all duration-[var(--motion-duration-instant)]";

const FIELD_INPUT_CLASS = `h-10 ${FIELD_SURFACE_CLASS}`;

function toDateInputValue(isoDate) {
  if (!isoDate) return "";
  try {
    return new Date(isoDate).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export default function ProfilPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState({
    fullName: "",
    birthDate: "",
    gender: "",
    bloodType: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Gagal memuat profil.");
          setLoading(false);
          return;
        }

        const p = data.profile || {};
        const snapshot = {
          fullName: p.fullName || "",
          birthDate: toDateInputValue(p.birthDate),
          gender: p.gender || "",
          bloodType: p.bloodType || "",
          phone: p.phone || "",
          address: p.address || "",
        };

        setEmail(data.email || "");
        setFullName(snapshot.fullName);
        setBirthDate(snapshot.birthDate);
        setGender(snapshot.gender);
        setBloodType(snapshot.bloodType);
        setPhone(snapshot.phone);
        setAddress(snapshot.address);
        setSavedSnapshot(snapshot);
        setLoading(false);
      } catch {
        if (!active) return;
        setError("Tidak dapat terhubung ke server.");
        setLoading(false);
      }
    }

    fetchProfile();
    return () => {
      active = false;
      setError("");
      setSuccess("");
    };
  }, []);

  const filledCount = useMemo(() => {
    const values = [fullName, birthDate, gender, bloodType, phone, address];
    return values.filter((v) => Boolean(v && v.trim())).length;
  }, [fullName, birthDate, gender, bloodType, phone, address]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      fullName !== savedSnapshot.fullName ||
      birthDate !== savedSnapshot.birthDate ||
      gender !== savedSnapshot.gender ||
      bloodType !== savedSnapshot.bloodType ||
      phone !== savedSnapshot.phone ||
      address !== savedSnapshot.address
    );
  }, [fullName, birthDate, gender, bloodType, phone, address, savedSnapshot]);

  const isNameInvalid = fullName.trim().length > 0 && fullName.trim().length < 2;

  function clearFeedback() {
    if (error) setError("");
    if (success) setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (fullName.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }

    setSaving(true);

    const payload = {
      fullName: fullName.trim(),
      birthDate: birthDate || null,
      gender: gender || null,
      bloodType: bloodType || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil.");
        setSaving(false);
        return;
      }

      setSavedSnapshot({
        fullName: payload.fullName,
        birthDate: birthDate || "",
        gender: gender || "",
        bloodType: bloodType || "",
        phone: phone.trim(),
        address: address.trim(),
      });
      setSuccess(data.message || "Profil berhasil diperbarui.");
      setSaving(false);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSaving(false);
    }
  }

  const completionPercent = Math.round((filledCount / 6) * 100);

  return (
    <div className="space-y-6">
      {/* Header Editorial Selaras Landing Page */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Identitas Pasien
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Profil Pribadi
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Lengkapi identitas dasar dan golongan darah sebagai rujukan penting
            saat kondisi darurat.
          </p>
        </div>

        {!loading && (
          <Badge
            variant="secondary"
            className="w-fit bg-card text-foreground border-0 px-3.5 py-1.5 text-xs font-semibold font-mono tabular-nums"
          >
            Kelengkapan: {filledCount} / 6
          </Badge>
        )}
      </header>

      {/* Alerts */}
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

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <Card className="lg:col-span-4 border-0 shadow-none">
            <CardContent className="space-y-4">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </CardContent>
          </Card>

          <Card className="lg:col-span-8 border-0 shadow-none">
            <CardHeader>
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Kolom Kiri (4 Cols): Kartu Ringkasan Identitas & Privasi */}
          <Card className="lg:col-span-4 border-0 shadow-none flex flex-col justify-between gap-5">
            <CardContent className="space-y-5 pt-1">
              {/* Kartu Navy Selaras Hero Landing Page */}
              <div className="relative overflow-hidden rounded-xl bg-[var(--color-surface-strong)] text-white p-5 space-y-4">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -right-2 -bottom-2 font-extrabold tracking-tighter text-4xl opacity-[0.07]"
                >
                  MEDIPASS.
                </span>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-white/70">
                    Ringkasan Profil
                  </span>
                  {bloodType ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-emergency-accent)] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                      {bloodType}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/75">
                      Gol. Darah —
                    </span>
                  )}
                </div>

                <div className="relative z-10 space-y-1 min-w-0">
                  <p className="text-lg font-bold tracking-tight leading-snug break-words">
                    {fullName.trim() || "Nama Belum Diisi"}
                  </p>
                  <p className="text-xs text-white/70 truncate">{email}</p>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/60">
                      Jenis Kelamin
                    </p>
                    <p className="font-semibold mt-0.5 truncate">
                      {gender || "Belum dipilih"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/60">
                      Tanggal Lahir
                    </p>
                    <p className="font-semibold font-mono tabular-nums mt-0.5">
                      {birthDate || "Belum diisi"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Indikator Kelengkapan */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    Kelengkapan Identitas
                  </span>
                  <span className="font-mono tabular-nums font-bold text-primary">
                    {completionPercent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-[var(--motion-duration-instant)]"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>

              {/* Catatan Privasi Data Profil */}
              <div className="rounded-xl bg-muted/50 p-4 flex items-start gap-3">
                <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <strong className="font-semibold text-foreground">
                    Privasi Terjaga:
                  </strong>{" "}
                  Email, nomor telepon pribadi, dan alamat domisili tidak pernah
                  ditampilkan pada halaman pemindaian QR publik.
                </p>
              </div>
            </CardContent>

            <CardFooter className="pt-0">
              <Button
                asChild
                variant="secondary"
                className="w-full justify-between font-semibold"
              >
                <Link href="/dashboard/qr">
                  <span className="inline-flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-primary" />
                    Atur Tampilan di QR Saya
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Kolom Kanan (8 Cols): Formulir Profil Pribadi */}
          <Card className="lg:col-span-8 border-0 shadow-none flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold tracking-tight">
                Informasi Dasar &amp; Kontak Pribadi
              </CardTitle>
              <CardDescription className="text-sm">
                Perubahan yang disimpan akan otomatis memperbarui ringkasan
                kartu darurat Anda.
              </CardDescription>
              <CardAction>
                <Badge
                  variant="secondary"
                  className={
                    hasUnsavedChanges
                      ? "bg-amber-100 text-amber-900 border-transparent font-semibold"
                      : "bg-primary/10 text-primary border-transparent font-semibold"
                  }
                >
                  {hasUnsavedChanges ? "Belum Disimpan" : "Tersimpan"}
                </Badge>
              </CardAction>
            </CardHeader>

            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col justify-between"
            >
              <CardContent className="space-y-5 pt-2">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="account-email">Email Akun</Label>
                    <Input
                      id="account-email"
                      type="email"
                      value={email}
                      disabled
                      aria-describedby="email-help"
                      className="h-10 rounded-lg border border-border/50 bg-muted/60 shadow-none text-muted-foreground cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullName">
                      Nama Lengkap <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="fullName"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={fullName}
                      aria-invalid={isNameInvalid || undefined}
                      onChange={(e) => {
                        clearFeedback();
                        setFullName(e.target.value);
                      }}
                      placeholder="Nama lengkap sesuai identitas"
                      className={FIELD_INPUT_CLASS}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Tanggal Lahir</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={birthDate}
                      onChange={(e) => {
                        clearFeedback();
                        setBirthDate(e.target.value);
                      }}
                      className={`${FIELD_INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">Jenis Kelamin</Label>
                    <Select
                      value={gender || NONE_VALUE}
                      onValueChange={(value) => {
                        clearFeedback();
                        setGender(value === NONE_VALUE ? "" : value);
                      }}
                    >
                      <SelectTrigger
                        id="gender"
                        className={`w-full ${FIELD_INPUT_CLASS}`}
                      >
                        <SelectValue placeholder="-- Pilih Jenis Kelamin --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE_VALUE}>
                          -- Pilih Jenis Kelamin --
                        </SelectItem>
                        {GENDERS.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bloodType">Golongan Darah</Label>
                    <Select
                      value={bloodType || NONE_VALUE}
                      onValueChange={(value) => {
                        clearFeedback();
                        setBloodType(value === NONE_VALUE ? "" : value);
                      }}
                    >
                      <SelectTrigger
                        id="bloodType"
                        className={`w-full ${FIELD_INPUT_CLASS}`}
                      >
                        <SelectValue placeholder="-- Pilih Golongan Darah --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE_VALUE}>
                          -- Pilih Golongan Darah --
                        </SelectItem>
                        {BLOOD_TYPES.map((bt) => (
                          <SelectItem key={bt} value={bt}>
                            {bt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Nomor Telepon Pribadi</Label>
                    <Input
                      id="phone"
                      type="tel"
                      maxLength={25}
                      value={phone}
                      onChange={(e) => {
                        clearFeedback();
                        setPhone(e.target.value);
                      }}
                      placeholder="Contoh: 081234567890"
                      className={`${FIELD_INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Alamat Domisili</Label>
                  <Textarea
                    id="address"
                    rows={3}
                    maxLength={300}
                    value={address}
                    aria-describedby="address-help"
                    onChange={(e) => {
                      clearFeedback();
                      setAddress(e.target.value);
                    }}
                    placeholder="Alamat tempat tinggal saat ini"
                    className={`min-h-24 ${FIELD_SURFACE_CLASS}`}
                  />
                </div>
              </CardContent>

              <CardFooter className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-sm text-muted-foreground">
                  {hasUnsavedChanges
                    ? "Ada perubahan profil yang belum disimpan."
                    : "Seluruh data profil sudah tersimpan."}
                </span>
                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto font-semibold active:translate-y-px transition-all duration-[var(--motion-duration-instant)]"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save />
                      Simpan Perubahan
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
