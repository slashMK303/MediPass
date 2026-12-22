import { redirect } from "next/navigation";

export default function KontakRedirectPage() {
  redirect("/dashboard/medis#kontak-darurat");
}
