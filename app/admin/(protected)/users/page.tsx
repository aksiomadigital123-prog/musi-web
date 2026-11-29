import { redirect } from "next/navigation";
import { UsersManager } from "@/components/admin/UsersManager";
import {
  getCurrentEditorialUser,
  getEditorialUsersAdmin,
} from "@/lib/data/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manajemen Akun Redaksi",
};

export default async function AdminUsersPage() {
  const actor = await getCurrentEditorialUser();
  if (!actor) redirect("/admin/login");
  if (actor.role !== "admin") {
    redirect("/admin?denied=role");
  }

  const users = await getEditorialUsersAdmin(actor);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Manajemen Akun & Peran Redaksi
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola tim redaksi Musi Jurnal, tambahkan jurnalis staf, atau atur
          hak akses Super Admin.
        </p>
      </div>

      <UsersManager initialUsers={users} currentActorId={actor.id} />
    </div>
  );
}
