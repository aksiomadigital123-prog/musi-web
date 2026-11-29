"use client";

import { useState } from "react";
import { Shield, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import type { Profile, UserRole } from "@/types/database.types";

interface UsersManagerProps {
  initialUsers: Profile[];
  currentActorId: string;
}

export function UsersManager({
  initialUsers,
  currentActorId,
}: UsersManagerProps) {
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [affiliation, setAffiliation] = useState("Reporter Musi Jurnal KEMASS");
  const [role, setRole] = useState<UserRole>("staff");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          affiliation,
          role,
          password: password || undefined,
        }),
      });
      const payload = (await res.json()) as { error?: string; user?: Profile };
      if (!res.ok || !payload.user) {
        setError(payload.error || "Gagal menambah akun redaksi.");
        return;
      }
      setUsers((prev) => [...prev, payload.user!]);
      setFullName("");
      setEmail("");
      setPassword("");
      setMessage(`Akun redaksi ${payload.user.full_name} berhasil ditambahkan.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (
    id: string,
    updates: { role?: UserRole; is_active?: boolean }
  ) => {
    setMessage(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    const payload = (await res.json()) as { user?: Profile };
    if (res.ok && payload.user) {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? payload.user! : u))
      );
      setMessage("Hak akses akun redaksi diperbarui.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-ink">Tambah Akun Redaksi</h2>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="usr-name" className="block text-xs font-semibold text-ink">
            Nama Lengkap
          </label>
          <Input
            id="usr-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama anggota redaksi"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="usr-email" className="block text-xs font-semibold text-ink">
            Email Resmi
          </label>
          <Input
            id="usr-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@musijurnal.org"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="usr-aff" className="block text-xs font-semibold text-ink">
            Jabatan / Afiliasi
          </label>
          <Input
            id="usr-aff"
            value={affiliation}
            onChange={(e) => setAffiliation(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="usr-role" className="block text-xs font-semibold text-ink">
            Peran RBAC
          </label>
          <Select
            id="usr-role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          >
            <option value="staff">Staf Redaksi (Penulis terkunci)</option>
            <option value="admin">Super Admin (Akses Penuh)</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="usr-pass" className="block text-xs font-semibold text-ink">
            Kata Sandi Awal (Opsional)
          </label>
          <Input
            id="usr-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Menambahkan..." : "Buat Akun Redaksi"}
        </Button>
      </form>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">
            Daftar Tim Redaksi ({users.length})
          </h2>
          {message && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {message}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {users.map((u) => (
            <article
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-ink">{u.full_name}</span>
                  <Badge variant={u.role === "admin" ? "primary" : "neutral"}>
                    <Shield className="h-3 w-3" />
                    <span>{u.role === "admin" ? "Super Admin" : "Staf"}</span>
                  </Badge>
                  <Badge variant={u.is_active ? "success" : "danger"}>
                    {u.is_active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">{u.email}</p>
                <p className="text-xs text-ink-muted">{u.affiliation}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Select
                  aria-label={`Ubah peran ${u.full_name}`}
                  value={u.role}
                  disabled={u.id === currentActorId}
                  onChange={(e) =>
                    handleUpdate(u.id, { role: e.target.value as UserRole })
                  }
                  className="h-9 w-36 text-xs"
                >
                  <option value="staff">Staf</option>
                  <option value="admin">Super Admin</option>
                </Select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={u.id === currentActorId}
                  onClick={() =>
                    handleUpdate(u.id, { is_active: !u.is_active })
                  }
                >
                  {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
