
"use client";

import { useEffect, useState } from "react";

type Application = {
  id: string;
  status: string;
  appliedAt: string;
  candidate: {
    user: {
      name: string;
      email: string;
    };
  };
  job: {
    title: string;
  };
};

const statuses = [
  "APPLIED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "HIRED",
];

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function loadApplications() {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Applications load nahi ho paayi.");
      }

      setApplications(data.applications ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId: id,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Status update failed."
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application.id === id
            ? {
                ...application,
                status: data.application?.status ?? status,
              }
            : application
        )
      );

      setMessage("Application status updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Candidate Applications
        </h1>

        <p className="mt-2 text-gray-600">
          Review candidates and manage their application status.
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
          <p className="mt-8 text-gray-600">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="mt-8 rounded-xl bg-white p-6 text-gray-600 shadow-sm">
            No applications received yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-5">
            {applications.map((application) => (
              <div
                key={application.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {application.candidate.user.name}
                    </h2>

                    <p className="mt-1 text-gray-600">
                      {application.candidate.user.email}
                    </p>

                    <p className="mt-4 font-medium text-gray-800">
                      {application.job.title}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Applied on:{" "}
                      {new Date(application.appliedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                    {application.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor={`status-${application.id}`}
                    className="text-sm font-medium text-gray-700"
                  >
                    Update status:
                  </label>

                  <select
                    id={`status-${application.id}`}
                    value={application.status}
                    disabled={updatingId === application.id}
                    onChange={(event) =>
                      updateStatus(application.id, event.target.value)
                    }
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>

                  {updatingId === application.id && (
                    <span className="text-sm text-gray-500">
                      Updating...
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
