
"use client";

import { useEffect, useState } from "react";

type Job = {
  id: string;
  title: string;
  description: string;
  location: string | null;
  employmentType: string | null;
  status: string;
};

export default function CandidateJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingJob, setApplyingJob] = useState<string | null>(null);
  const [appliedJobs, setAppliedJobs] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadJobs() {
      try {
        const response = await fetch("/api/jobs");
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Unable to load jobs.");
        }

        setJobs((data.jobs ?? []).filter(
          (job: Job) => job.status === "OPEN"
        ));
      } catch {
        setError("Jobs load nahi ho paayi. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  async function applyForJob(jobId: string) {
    setApplyingJob(jobId);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Application failed.");
      }

      setAppliedJobs((previous) => [...previous, jobId]);
      setMessage("Application submitted successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setApplyingJob(null);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Available Jobs
        </h1>

        <p className="mt-2 text-gray-600">
          Explore opportunities and find your next career move.
        </p>

        {message && (
          <p className="mt-5 rounded-lg bg-green-100 p-3 text-green-800">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-8 text-gray-600">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="mt-8 text-gray-600">No open jobs available.</p>
        ) : (
          <div className="mt-8 grid gap-6">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-gray-900">
                  {job.title}
                </h2>

                <p className="mt-3 text-gray-700">
                  {job.description}
                </p>

                <p className="mt-4 text-sm text-gray-500">
                  {job.location || "Location not specified"} ·{" "}
                  {job.employmentType || "Employment type not specified"}
                </p>

                <span className="mt-4 inline-block rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                  OPEN
                </span>

                <div className="mt-5">
                  <button
                    onClick={() => applyForJob(job.id)}
                    disabled={
                      applyingJob === job.id ||
                      appliedJobs.includes(job.id)
                    }
                    className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                  >
                    {applyingJob === job.id
                      ? "Applying..."
                      : appliedJobs.includes(job.id)
                      ? "Applied"
                      : "Apply Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
