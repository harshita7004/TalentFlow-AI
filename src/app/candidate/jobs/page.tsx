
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

type Application = {
  id: string;
  status: string;
  appliedAt: string;
  job: {
    id: string;
    title: string;
    location: string | null;
    employmentType: string | null;
  };
};

const statusStyles: Record<string, string> = {
  APPLIED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-800",
  SHORTLISTED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  HIRED: "bg-emerald-100 text-emerald-800",
};

export default function CandidateJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingJob, setApplyingJob] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        fetch("/api/jobs"),
        fetch("/api/applications"),
      ]);

      const jobsData = await jobsResponse.json();
      const applicationsData = await applicationsResponse.json();

      if (!jobsResponse.ok) {
        throw new Error(jobsData.message || "Unable to load jobs.");
      }

      if (!applicationsResponse.ok) {
        throw new Error(
          applicationsData.message || "Unable to load applications."
        );
      }

      setJobs(
        (jobsData.jobs ?? []).filter((job: Job) => job.status === "OPEN")
      );

      setApplications(applicationsData.applications ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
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
        throw new Error(data.message || "Application failed.");
      }

      setMessage("Application submitted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setApplyingJob(null);
    }
  }

  const appliedJobIds = applications.map((application) => application.job.id);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Career Opportunities
        </h1>

        <p className="mt-2 text-gray-600">
          Explore jobs, apply, and track your application progress.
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
          <p className="mt-8 text-gray-600">Loading...</p>
        ) : (
          <>
            <section className="mt-10">
              <h2 className="text-2xl font-bold text-gray-900">
                My Applications
              </h2>

              {applications.length === 0 ? (
                <p className="mt-4 rounded-xl bg-white p-6 text-gray-600 shadow-sm">
                  You have not applied for any jobs yet.
                </p>
              ) : (
                <div className="mt-5 grid gap-4">
                  {applications.map((application) => (
                    <div
                      key={application.id}
                      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {application.job.title}
                          </h3>

                          <p className="mt-2 text-sm text-gray-500">
                            {application.job.location || "Location not specified"}
                            {" · "}
                            {application.job.employmentType || "Type not specified"}
                          </p>

                          <p className="mt-2 text-sm text-gray-500">
                            Applied on:{" "}
                            {new Date(application.appliedAt).toLocaleDateString()}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-sm font-semibold ${
                            statusStyles[application.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {application.status.replaceAll("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900">
                Available Jobs
              </h2>

              {jobs.length === 0 ? (
                <p className="mt-4 rounded-xl bg-white p-6 text-gray-600 shadow-sm">
                  No open jobs available right now.
                </p>
              ) : (
                <div className="mt-5 grid gap-6">
                  {jobs.map((job) => {
                    const alreadyApplied = appliedJobIds.includes(job.id);

                    return (
                      <div
                        key={job.id}
                        className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm"
                      >
                        <h3 className="text-xl font-semibold text-gray-900">
                          {job.title}
                        </h3>

                        <p className="mt-3 text-gray-700">
                          {job.description}
                        </p>

                        <p className="mt-4 text-sm text-gray-500">
                          {job.location || "Location not specified"}
                          {" · "}
                          {job.employmentType || "Employment type not specified"}
                        </p>

                        <span className="mt-4 inline-block rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                          OPEN
                        </span>

                        <div className="mt-5">
                          <button
                            onClick={() => applyForJob(job.id)}
                            disabled={applyingJob === job.id || alreadyApplied}
                            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                          >
                            {applyingJob === job.id
                              ? "Applying..."
                              : alreadyApplied
                              ? "Already Applied"
                              : "Apply Now"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
