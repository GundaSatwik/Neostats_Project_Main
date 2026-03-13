"use client";

import { useEffect, useState } from "react";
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

interface AnalyticsOverview {
  byStatus: { _id: string; count: number }[];
  byCategory: { _id: string; count: number }[];
  byDepartment: { _id: string; count: number }[];
  hotspots: { department: string; category: string; count: number }[];
}

export default function DashboardPage() {
  const [inbox, setInbox] = useState<CaseItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [cases, overview] = await Promise.all([
          apiFetch<CaseItem[]>("/cases/inbox"),
          apiFetch<AnalyticsOverview>("/analytics/overview"),
        ]);
        setInbox(cases);
        setAnalytics(overview);
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError("Failed to load dashboard data. Check your role and login.");
      }
    }
    load();
  }, []);

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">
          Secretariat / Management dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inbox of incoming cases, plus hotspots by department and category.
        </p>
        {error && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <div className="mt-4 space-y-3">
          {inbox.length === 0 && (
            <p className="text-sm text-slate-500">No cases yet.</p>
          )}
          {inbox.map((c) => (
            <div
              key={c._id}
              className="rounded-md border border-slate-200 p-3 text-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{c.title}</p>
                  <p className="text-xs font-mono text-slate-500">
                    {c.trackingId}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <p>{c.department}</p>
                  <p>{c.category}</p>
                  <p className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-700">
                    {c.status}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {analytics && (
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold tracking-tight">
            Analytics overview
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                By status
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {analytics.byStatus.map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between text-slate-800"
                  >
                    <span>{s._id}</span>
                    <span className="font-medium">{s.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                By category
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {analytics.byCategory.map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between text-slate-800"
                  >
                    <span>{s._id}</span>
                    <span className="font-medium">{s.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                By department
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {analytics.byDepartment.map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between text-slate-800"
                  >
                    <span>{s._id}</span>
                    <span className="font-medium">{s.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Hotspots (5+ cases)
            </h3>
            <ul className="mt-2 space-y-1 text-sm">
              {analytics.hotspots.length === 0 && (
                <li className="text-slate-500">
                  No hotspots yet — keep an eye on trends here.
                </li>
              )}
              {analytics.hotspots.map((h) => (
                <li
                  key={`${h.department}-${h.category}`}
                  className="flex items-center justify-between rounded-md bg-amber-50 px-3 py-1.5 text-amber-900"
                >
                  <span>
                    {h.department} • {h.category}
                  </span>
                  <span className="font-semibold">{h.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

