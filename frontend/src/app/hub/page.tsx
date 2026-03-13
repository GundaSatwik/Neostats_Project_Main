async function fetchJson<T>(path: string): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api";
  const res = await fetch(`${base}${path}`, { next: { revalidate: 60 } });
  if (!res.ok) {
    throw new Error("Failed to load");
  }
  return res.json();
}

interface DigestItem {
  trackingId: string;
  title: string;
  department: string;
  category: string;
  updatedAt: string;
}

interface ImpactItem {
  trackingId: string;
  raised: string;
  department: string;
  category: string;
  actionTaken: string;
  updatedAt: string;
}

interface MinuteItem {
  _id: string;
  title: string;
  meetingDate?: string;
  filePath: string;
}

export default async function HubPage() {
  const [digest, impact, minutes] = await Promise.all([
    fetchJson<DigestItem[]>("/public/digest"),
    fetchJson<ImpactItem[]>("/public/impact"),
    fetchJson<MinuteItem[]>("/public/minutes"),
  ]);

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">
          Quarterly digest
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Recent resolved cases and how they were handled.
        </p>
        <div className="mt-4 space-y-3">
          {digest.length === 0 && (
            <p className="text-sm text-slate-500">No resolved cases yet.</p>
          )}
          {digest.map((d) => (
            <div
              key={d.trackingId}
              className="rounded-md border border-slate-200 p-3"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {d.trackingId}
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {d.title}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <p>{d.department}</p>
                  <p>{d.category}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold tracking-tight">
          Impact tracking
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          How staff feedback translated into concrete changes.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-3 py-2">Tracking ID</th>
                <th className="px-3 py-2">What was raised</th>
                <th className="px-3 py-2">Department</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">What changed</th>
              </tr>
            </thead>
            <tbody>
              {impact.map((i) => (
                <tr key={i.trackingId} className="border-b last:border-none">
                  <td className="px-3 py-2 font-mono text-xs text-slate-500">
                    {i.trackingId}
                  </td>
                  <td className="px-3 py-2 text-sm text-slate-800">
                    {i.raised}
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-600">
                    {i.department}
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-600">
                    {i.category}
                  </td>
                  <td className="px-3 py-2 text-sm text-slate-800">
                    {i.actionTaken}
                  </td>
                </tr>
              ))}
              {impact.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-4 text-center text-sm text-slate-500"
                  >
                    No impact items yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold tracking-tight">
          Minutes archive
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Meeting documents shared by management and JCC.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {minutes.length === 0 && (
            <li className="text-slate-500">No minutes uploaded yet.</li>
          )}
          {minutes.map((m) => (
            <li
              key={m._id}
              className="flex items-center justify-between gap-4 rounded-md border border-slate-200 px-3 py-2"
            >
              <div>
                <p className="font-medium text-slate-900">{m.title}</p>
                {m.meetingDate && (
                  <p className="text-xs text-slate-500">
                    {new Date(m.meetingDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              <a
                href={m.filePath}
                className="text-xs font-medium text-slate-900 underline"
                target="_blank"
                rel="noreferrer"
              >
                View PDF
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

