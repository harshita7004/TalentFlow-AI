
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    employmentType: "Full-time",
  });

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!response.ok || !data.user) {
          router.push("/login");
          return;
        }

        if (data.user.role !== "RECRUITER") {
          setMessage("Only recruiters can create jobs.");
          return;
        }

        setUserId(data.user.id);
      } catch {
        setMessage("Unable to verify your login. Please login again.");
      } finally {
        setLoadingUser(false);
      }
    }

    loadUser();
  }, [router]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId) {
      setMessage("Recruiter account could not be verified.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          createdById: userId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create job.");
      }

      setMessage("Job created successfully!");

      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1000);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

  if (loadingUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-700">
        Verifying recruiter account...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <Link
          href="/"
          className="text-sm font-semibold text-violet-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold text-slate-900">
            Create Job Opening
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Add a new opportunity to TalentFlow AI.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Job Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g. Cloud Engineer"
              className={inputStyle}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Job Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={6}
              placeholder="Describe responsibilities and required skills..."
              className={inputStyle}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Location
            </label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Hyderabad / Remote"
              className={inputStyle}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Employment Type
            </label>
            <select
              name="employmentType"
              value={form.employmentType}
              onChange={handleChange}
              className={inputStyle}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Contract</option>
              <option>Remote</option>
            </select>
          </div>

          {message && (
            <p className="rounded-xl bg-violet-50 p-3 text-sm font-medium text-violet-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !userId}
            className="w-full rounded-xl bg-violet-600 py-3.5 font-semibold text-white shadow-md hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Publishing Job..." : "Publish Job"}
          </button>
        </form>
      </div>
    </main>
  );
}
