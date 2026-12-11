import MedicalRecordsPanel from "@/components/MedicalRecordsPanel";
import EmergencyContactsPanel from "@/components/EmergencyContactsPanel";

export default function MedisDanKontakPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">
          Catatan Kesehatan &amp; ICE
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Data Medis &amp; Kontak Darurat
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola alergi, riwayat kondisi, obat rutin, dan kontak keluarga dalam
          satu halaman.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7">
          <MedicalRecordsPanel />
        </div>
        <div id="kontak-darurat" className="lg:col-span-5">
          <EmergencyContactsPanel />
        </div>
      </div>
    </div>
  );
}
