"use client";

import { FormEvent, useEffect, useState } from "react";
import { API_BASE, apiFetch, type AuthUser } from "@/lib/api";

interface PollOption {
  id: string;
  label: string;
  votes: number;
}

interface Poll {
  _id: string;
  question: string;
  options: PollOption[];
  voters: string[];
}

export default function PollsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        try {
          const me = await apiFetch<AuthUser>("/auth/me");
          setUser(me);
        } catch {
          setUser(null);
        }
        const data = await apiFetch<Poll[]>("/polls");
        setPolls(data);
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError("Failed to load polls.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const isSecretariatOrAdmin =
    user?.role === "secretariat" || user?.role === "admin";

  async function handleCreatePoll(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const cleanOptions = optionsText
        .split("\n")
        .map((o) => o.trim())
        .filter(Boolean);
      if (cleanOptions.length < 2) {
        setError("Provide at least two options.");
        setSubmitting(false);
        return;
      }
      await apiFetch<Poll>("/polls", {
        method: "POST",
        body: JSON.stringify({ question, options: cleanOptions }),
      });
      setQuestion("");
      setOptionsText("");
      const data = await apiFetch<Poll[]>("/polls");
      setPolls(data);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to create poll.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVote(pollId: string, optionId: string) {
    try {
      setError(null);
      await apiFetch<Poll>(`/polls/${pollId}/vote`, {
        method: "POST",
        body: JSON.stringify({ optionId }),
      });
      const data = await apiFetch<Poll[]>("/polls");
      setPolls(data);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to register vote.");
    }
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Staff polls
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your views anonymously on key topics. You can vote once per
          poll.
        </p>
      </section>

      {isSecretariatOrAdmin && (
        <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-900">
            Create a new poll
          </h2>
          <form onSubmit={handleCreatePoll} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-800">
                Question
              </label>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800">
                Options (one per line)
              </label>
              <textarea
                value={optionsText}
                onChange={(e) => setOptionsText(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create poll"}
            </button>
          </form>
        </section>
      )}

      <section className="space-y-4">
        {loading && (
          <p className="text-sm text-slate-600">Loading polls...</p>
        )}
        {!loading && polls.length === 0 && (
          <p className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 text-sm text-slate-600 shadow-sm backdrop-blur">
            No polls yet. Secretariat can create one above.
          </p>
        )}
        {polls.map((poll) => {
          const totalVotes = poll.options.reduce(
            (sum, o) => sum + o.votes,
            0
          );
          return (
            <div
              key={poll._id}
              className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {poll.question}
              </h3>
              <div className="mt-4 space-y-2">
                {poll.options.map((opt) => {
                  const pct =
                    totalVotes === 0
                      ? 0
                      : Math.round((opt.votes / totalVotes) * 100);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleVote(poll._id, opt.id)}
                      className="flex w-full flex-col rounded-lg border border-slate-200 px-3 py-2 text-left text-sm hover:border-slate-300 hover:bg-slate-50"
                    >
                      <span className="font-medium text-slate-900">
                        {opt.label}
                      </span>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span>
                          {opt.votes} ({pct}%)
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Total votes: {totalVotes}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}

