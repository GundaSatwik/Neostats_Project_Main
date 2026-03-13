"use client";

import { FormEvent, useState } from "react";
import { API_BASE } from "@/lib/api";

export default function UploadMinutesPage() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    if (!file) {
      setError("Please choose a PDF file.");
      return;
    }

    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("neoconnect_token")
        : null;

    const formData = new FormData();
    formData.append("title", title);
    if (date) formData.append("meetingDate", date);
    formData.append("file", file);

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/public/minutes`, {
        method: "POST",
        body: formData,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Upload failed");
      }
      setTitle("");
      setDate("");
      setFile(null);
      setMessage("Minutes uploaded successfully.");
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError(
        "Failed to upload minutes. Make sure you are signed in as secretariat or admin."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200/70 bg-white/70 p-8 shadow-sm backdrop-blur">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Upload meeting minutes
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Secretariat and management can share official documents with staff. PDF
        format is recommended.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-800">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800">
            Meeting date (optional)
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800">
            PDF file
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-slate-800"
          />
        </div>

        {message && (
          <p className="text-sm text-emerald-700" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? "Uploading..." : "Upload"}
        </button>
      </form>
    </div>
  );
}

