
"use client";

import { useEffect, useState } from "react";

type ScreeningResult = {
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  jobId: string;
  jobTitle: string;
  status: string;
  resumeId: string;
  resumeName: string;
  uploadedAt: string;
};

type ScreeningOutcome = {
  candidateName: string;
  jobTitle: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  totalRequiredSkills: number;
  screeningType: string;
  recommendation: string;
};

export default function ScreeningPage() {
  const [results, setResults] = useState<ScreeningResult[]>([]);
  const [jobs, setJobs] = useState<{ id: string; title: string }[]>([]);
  const [jobId, setJobId] = useState("");
  const [loading, setLoading] = useState(true);
  const [screeningId, setScreeningId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<ScreeningOutcome | null>(null);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [jobsResponse, resultsResponse] = await Promise.all([
        fetch("/api/jobs"),
        fetch("/api/screening"),
      ]);

      const jobsData = await jobsResponse.json();
      const resultsData = await resultsResponse.json();

      if (!jobsResponse.ok) {
        throw new Error(jobsData.message || "Unable to load jobs.");
      }

      if (!resultsResponse.ok) {
        throw new Error(resultsData.message || "Unable to load candidates.");
      }

      setJobs(jobsData.jobs ?? []);
      setResults(resultsData.results ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function screenResume(result: ScreeningResult) {
    setScreeningId(result.resumeId);
    setMessage("");
    setError("");
    setOutcome(null);

    try {
      const response = await fetch("/api/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: result.resumeId,
          jobId: result.jobId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to process resume.");
      }

      setOutcome(data as ScreeningOutcome);
      setMessage(data.message || "Resume screening completed.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Screening failed."
      );
    } finally {
      setScreeningId("");
    }
  }

  const filteredResults = jobId
    ? results.filter((result) => result.jobId === jobId)
    : results;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Resume Screening
        </h1>

        <p className="mt-2 text-gray-600">
          Review applicant resumes and compare their technical skills
          with your job requirements.
        </p>

        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <label className="font-medium text-gray-800">
            Filter by Job
          </label>

          <select
            value={jobId}
            onChange={(event) => {
              setJobId(event.target.value);
              setOutcome(null);
              setMessage("");
              setError("");
            }}
            className="mt-3 block w-full max-w-md rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
          >
            <option value="">All Jobs</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </section>

        {message && (
          <p className="mt-5 rounded-lg bg-green-100 p-4 text-green-800">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {outcome && (
          <section className="mt-6 rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Screening Result
                </h2>
                <p className="mt-1 text-gray-600">
                  {outcome.candidateName} · {outcome.jobTitle}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm text-gray-500">Skill Match</p>
                <p className="text-3xl font-bold text-blue-700">
                  {outcome.score}%
                </p>
              </div>
            </div>

            <div
              className="mt-4 h-3 overflow-hidden rounded-full bg-gray-200"
              role="progressbar"
              aria-valuenow={outcome.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Resume skill match percentage"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${Math.max(0, Math.min(100, outcome.score))}%`,
                }}
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="font-semibold text-green-700">
                  Matched Skills ({outcome.matchedSkills.length})
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {outcome.matchedSkills.length > 0 ? (
                    outcome.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No matching skills found.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-red-700">
                  Missing Skills ({outcome.missingSkills.length})
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {outcome.missingSkills.length > 0 ? (
                    outcome.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No missing skills.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
              <h3 className="font-semibold text-gray-900">
                Recommendation
              </h3>
              <p className="mt-2 text-gray-700">
                {outcome.recommendation}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Screening method: {outcome.screeningType}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Required skills evaluated: {outcome.totalRequiredSkills}
              </p>
            </div>
          </section>
        )}

        {loading ? (
          <p className="mt-8 text-gray-600">Loading candidates...</p>
        ) : filteredResults.length === 0 ? (
          <p className="mt-8 rounded-xl bg-white p-6 text-gray-600">
            No candidate resumes found for your jobs.
          </p>
        ) : (
          <div className="mt-8 grid gap-5">
            {filteredResults.map((result) => (
              <article
                key={result.resumeId}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {result.candidateName}
                    </h2>

                    <p className="mt-1 text-gray-600">
                      {result.candidateEmail}
                    </p>

                    <p className="mt-3 font-medium text-gray-800">
                      {result.jobTitle}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Resume: {result.resumeName}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Uploaded:{" "}
                      {new Date(result.uploadedAt).toLocaleDateString()}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Application status: {result.status}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
                    Resume Available
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={`/api/resumes/${result.resumeId}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-blue-600 px-5 py-2 text-blue-700 hover:bg-blue-50"
                  >
                    View Resume
                  </a>

                  <button
                    type="button"
                    onClick={() => screenResume(result)}
                    disabled={screeningId !== ""}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    {screeningId === result.resumeId
                      ? "Processing..."
                      : "Check Resume"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
