import { redirect } from "next/navigation";
import { ComplaintsManager } from "@/components/admin/ComplaintsManager";
import {
  getComplaintsAdmin,
  getCurrentEditorialUser,
} from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengaduan Masalah Warga",
};

export default async function AdminComplaintsPage() {
  const actor = await getCurrentEditorialUser();
  if (!actor) redirect("/admin/login");
  if (actor.role !== "admin") {
    redirect("/admin?denied=role");
  }

  const complaints = await getComplaintsAdmin(actor);

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-2xl font-bold text-ink">
          Modul Pengaduan Masalah Warga (Rahasia)
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Akses khusus Super Admin untuk menindaklanjuti tiket pengaduan warga
          KEMASS Mesir, bukti lampiran privat, dan pelacakan investigasi.
        </p>
      </div>

      <ComplaintsManager
        initialComplaints={complaints}
        actorRole={actor.role}
        actorName={actor.full_name}
      />
    </div>
  );
}
