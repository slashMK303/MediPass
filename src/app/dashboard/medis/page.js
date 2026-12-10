"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HeartPulse,
  ShieldAlert,
  Activity,
  Pill,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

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

export default function MedisPage() {
  const [activeTab, setActiveTab] = useState("ALLERGY");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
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
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setStatus("");
    setRecordedAt("");
    setDescription("");
    setShowForm(false);
  }

  function openAddForm() {
    setError("");
    setSuccess("");
    setEditingId(null);
    setTitle("");
    setStatus("");
    setRecordedAt("");
    setDescription("");
    setShowForm(true);
  }

  function openEditForm(record) {
    setError("");
    setSuccess("");
    setEditingId(record.id);
    setTitle(record.title || "");
    setStatus(record.status || "");
    setRecordedAt(toDateInputValue(record.recordedAt));
    setDescription(record.description || "");
    setShowForm(true);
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

  async function handleDelete(id) {
    if (!window.confirm("Hapus catatan medis ini?")) {
      return;
    }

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
        return;
      }

      setRecords((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        resetForm();
      }
      setSuccess(data.message || "Catatan medis berhasil dihapus.");
      setDeletingId(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <HeartPulse className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Informasi Medis</h1>
            <p className="text-sm text-slate-600">
              Kelola data alergi, riwayat kondisi medis, dan obat rutin Anda.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Tambah {currentTabConfig.label}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          const count = records.filter((r) => r.category === tab.key).length;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                resetForm();
                setError("");
                setSuccess("");
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-teal-600 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Alerts */}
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

      {/* Form Tambah / Edit */}
      {showForm && (
        <div className="rounded-2xl border border-teal-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? `Edit ${currentTabConfig.label}` : `Tambah ${currentTabConfig.label}`}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Tutup formulir"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="med-title"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Nama / Judul <span className="text-rose-600">*</span>
                </label>
                <input
                  id="med-title"
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={currentTabConfig.titlePlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="med-status"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Tingkat / Status
                </label>
                <input
                  id="med-status"
                  type="text"
                  maxLength={80}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  placeholder={currentTabConfig.statusPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="med-date"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Tanggal Dicatat / Mulai
                </label>
                <input
                  id="med-date"
                  type="date"
                  value={recordedAt}
                  onChange={(e) => setRecordedAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="med-desc"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Keterangan Tambahan
              </label>
              <textarea
                id="med-desc"
                rows={3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={currentTabConfig.descPlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? "Simpan Perubahan" : "Simpan Catatan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat informasi medis...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">{currentTabConfig.emptyText}</p>
            <button
              type="button"
              onClick={openAddForm}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              <Plus className="h-4 w-4" />
              Tambah sekarang
            </button>
          </div>
        ) : (
          filteredRecords.map((record) => {
            const dateLabel = formatDisplayDate(record.recordedAt);
            return (
              <div
                key={record.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {record.title}
                    </h3>
                    {record.status && (
                      <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                        {record.status}
                      </span>
                    )}
                    {dateLabel && (
                      <span className="text-xs text-slate-500">
                        • {dateLabel}
                      </span>
                    )}
                  </div>
                  {record.description && (
                    <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                      {record.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(record)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(record.id)}
                    disabled={deletingId === record.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    {deletingId === record.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Hapus
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
