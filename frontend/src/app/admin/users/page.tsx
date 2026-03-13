"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch, type UserRole } from "@/lib/api";

interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
}

const ROLES: UserRole[] = ["staff", "secretariat", "case_manager", "admin"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await apiFetch<UserSummary[]>("/auth/users");
        setUsers(data);
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError(
          "Failed to load users. Make sure you are signed in as an admin."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as UserRole;
    const department = (formData.get("department") as string) || undefined;

    setCreating(true);
    setError(null);
    try {
      await apiFetch("/auth/users", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role, department }),
      });
      form.reset();
      const data = await apiFetch<UserSummary[]>("/auth/users");
      setUsers(data);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to create user (maybe email already exists).");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          User management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Admin-only area for creating staff, secretariat, and case manager
          accounts.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
        <h2 className="text-lg font-semibold text-slate-900">
          Create new user
        </h2>
        <form
          onSubmit={handleCreate}
          className="mt-4 grid gap-4 md:grid-cols-2"
        >
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Name
            </label>
            <input
              name="name"
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Role
            </label>
            <select
              name="role"
              defaultValue="staff"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-800">
              Department (optional)
            </label>
            <input
              name="department"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
          {error && (
            <p className="md:col-span-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={creating}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create user"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
        <h2 className="text-lg font-semibold text-slate-900">Existing users</h2>
        {loading ? (
          <p className="mt-3 text-sm text-slate-600">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No users yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto text-sm">
            <table className="min-w-full border-separate border-spacing-y-1">
              <thead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-1 text-left">Name</th>
                  <th className="px-3 py-1 text-left">Email</th>
                  <th className="px-3 py-1 text-left">Role</th>
                  <th className="px-3 py-1 text-left">Department</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="rounded-lg bg-slate-50/80 text-slate-800"
                  >
                    <td className="px-3 py-1.5">{u.name}</td>
                    <td className="px-3 py-1.5">{u.email}</td>
                    <td className="px-3 py-1.5">{u.role}</td>
                    <td className="px-3 py-1.5">
                      {u.department || <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

