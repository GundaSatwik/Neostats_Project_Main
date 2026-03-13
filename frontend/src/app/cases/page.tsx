"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface CaseItem {
  _id: string;
  trackingId: string;
  title: string;
  department: string;
  category: string;
  status: string;
  createdAt: string;
}

interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
}

const STATUSES = ["new", "assigned", "in_progress", "pending", "resolved"];

export default function CasesPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [caseManagers, setCaseManagers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [inbox, managers] = await Promise.all([
          apiFetch<CaseItem[]>("/cases/inbox"),
          apiFetch<UserSummary[]>("/auth/users?role=case_manager"),
        ]);
        setCases(inbox);
        setCaseManagers(managers);
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError(
          "Failed to load cases. Make sure you are signed in as secretariat or admin."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleAssign(caseId: string, managerId: string) {
    setUpdatingId(caseId);
    try {
      await apiFetch(`/cases/${caseId}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ caseManagerId: managerId }),
      });
      const inbox = await apiFetch<CaseItem[]>("/cases/inbox");
      setCases(inbox);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to assign case.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleUpdateStatus(
    e: FormEvent<HTMLFormElement>,
    caseId: string
  ) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const status = formData.get("status") as string;
    const note = (formData.get("note") as string) || undefined;

    setUpdatingId(caseId);
    try {
      await apiFetch(`/cases/${caseId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, note }),
      });
      const inbox = await apiFetch<CaseItem[]>("/cases/inbox");
      setCases(inbox);
      form.reset();
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to update case.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Case inbox
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Secretariat view of all incoming cases. Assign them to case managers
          and update their status as work progresses.
        </p>
      </section>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-600">Loading cases...</p>
      ) : cases.length === 0 ? (
        <p className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 text-sm text-slate-600 shadow-sm backdrop-blur">
          No cases yet.
        </p>
      ) : (
        <div className="space-y-4">
          {cases.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-slate-200/70 bg-white/70 p-5 text-sm shadow-sm backdrop-blur"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {c.trackingId}
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-slate-900">
                    {c.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {c.department} • {c.category}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <label className="text-xs font-medium text-slate-700">
                    Assign to
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) =>
                      e.target.value &&
                      handleAssign(c._id, e.target.value as string)
                    }
                    className="w-44 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="">Select manager</option>
                    {caseManagers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.department || m.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <form
                onSubmit={(e) => handleUpdateStatus(e, c._id)}
                className="mt-4 flex flex-wrap items-center gap-3"
              >
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  Status
                  <select
                    name="status"
                    defaultValue={c.status}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <input
                  name="note"
                  placeholder="Optional note for audit trail"
                  className="min-w-[200px] flex-1 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <button
                  type="submit"
                  disabled={updatingId === c._id}
                  className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {updatingId === c._id ? "Saving..." : "Save"}
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

