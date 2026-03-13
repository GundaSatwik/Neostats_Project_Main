import Link from "next/link";

export default function Home() {
  return (
    <div className="flex w-full flex-col gap-8">
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 p-10 shadow-sm backdrop-blur">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-2xl" />

        <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
          Staff feedback & complaint platform
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
          Welcome to <span className="text-indigo-600">NeoConnect</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
          Raise issues safely, track outcomes transparently, and see how
          feedback turns into action—without anything getting lost.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/submit"
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
          >
            Submit feedback
          </Link>
          <Link
            href="/hub"
            className="rounded-xl border border-slate-300 bg-white/70 px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-white"
          >
            Browse public hub
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-slate-300 bg-white/70 px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-white"
          >
            Open dashboard
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Unique tracking IDs",
            desc: "Every submission is assigned an ID like NEO-YYYY-001.",
          },
          {
            title: "Escalation protection",
            desc: "If there’s no response within 7 working days, cases escalate automatically.",
          },
          {
            title: "Early hotspot detection",
            desc: "Departments with recurring issues get flagged so management can act sooner.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur"
          >
            <h2 className="text-base font-semibold text-slate-900">
              {card.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{card.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
