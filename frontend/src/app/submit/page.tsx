"use client";

import { FormEvent, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api";

export default function SubmitPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Safety");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("department", department);
      formData.append("location", location);
      formData.append("severity", severity);
      formData.append("isAnonymous", String(isAnonymous));
      if (file) {
        formData.append("attachment", file);
      }

      const token =
        typeof window !== "undefined"
          ? window.localStorage.getItem("neoconnect_token")
          : null;

      const res = await fetch(`${API_BASE}/cases`, {
        method: "POST",
        body: formData,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to submit case");
      }

      const data = await res.json();
      setMessage(
        `Submitted successfully. Your tracking ID is ${data.trackingId}. Keep this for reference.`
      );
      setTitle("");
      setDescription("");
      setDepartment("");
      setLocation("");
      setSeverity("Medium");
      setIsAnonymous(true);
      setFile(null);
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error(err);
      setError("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold tracking-tight">
        Submit feedback or complaint
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Your submission receives a unique tracking ID. Anonymous submissions are
        welcome; your identity will not be shared with management when this
        toggle is on.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option>Safety</option>
              <option>Policy</option>
              <option>Facilities</option>
              <option>HR</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Severity
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Department
            </label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              Location
            </label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
          <div>
            <p className="text-sm font-medium text-slate-800">
              Submit anonymously
            </p>
            <p className="text-xs text-slate-600">
              When enabled, your name is not stored with this case.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAnonymous((v) => !v)}
            className={`inline-flex h-6 w-11 items-center rounded-full border transition ${
              isAnonymous
                ? "bg-emerald-500 border-emerald-500"
                : "bg-slate-200 border-slate-300"
            }`}
          >
            <span
              className={`h-5 w-5 transform rounded-full bg-white shadow transition ${
                isAnonymous ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800">
            Attachment (photo or PDF)
          </label>
          <input
            type="file"
            accept="image/*,.pdf"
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
          disabled={loading}
          className="flex w-full items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
}

