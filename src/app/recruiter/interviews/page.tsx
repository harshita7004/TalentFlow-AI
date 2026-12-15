
"use client";

import { useEffect, useState, type FormEvent } from "react";

type Application = {
  id: string;
  status: string;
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

type Interview = {
  id: string;
  applicationId: string;
  scheduledAt: string;
  mode: string | null;
  meetingLink: string | null;
  status: string;
  application: {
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
};

export default function InterviewsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  const [applicationId, setApplicationId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [mode, setMode] = useState("ONLINE");
  const [meetingLink, setMeetingLink] = useState("");

  const [minDateTime, setMinDateTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [applicationResponse, interviewResponse] =
        await Promise.all([
          fetch("/api/applications"),
          fetch("/api/interviews"),
        ]);

      const applicationData = await applicationResponse.json();
      const interviewData = await interviewResponse.json();

      if (!applicationResponse.ok) {
        throw new Error(
          applicationData.message || "Unable to load applications."
        );
      }

      if (!interviewResponse.ok) {
        throw new Error(
          interviewData.message || "Unable to load interviews."
        );
      }

      setApplications(applicationData.applications ?? []);
      setInterviews(interviewData.interviews ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const now = new Date();

    const localDateTime = new Date(
      now.getTime() - now.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);

    setMinDateTime(localDateTime);
    loadData();
  }, []);

  async function scheduleInterview(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      if (!applicationId || !scheduledAt) {
        throw new Error("Please select a candidate and interview date.");
      }

      if (new Date(scheduledAt).getTime() <= Date.now()) {
        throw new Error("Please select a future interview date and time.");
      }

      if (mode === "ONLINE" && !meetingLink.trim()) {
        throw new Error("Please enter the online meeting link.");
      }

      const response = await fetch("/api/interviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId,
          scheduledAt: new Date(scheduledAt).toISOString(),
          mode,
          meetingLink: mode === "ONLINE" ? meetingLink.trim() : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to schedule interview."
        );
      }

      setMessage("Interview scheduled successfully!");

      setApplicationId("");
      setScheduledAt("");
      setMeetingLink("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Scheduling failed."
      );
    } finally {
      setSaving(false);
    }
  }

  const availableApplications = applications.filter(
    (application) =>
      !interviews.some(
        (interview) => interview.applicationId === application.id
      )
  );

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-bold text-gray-900">
          Interview Scheduling
        </h1>

        <p className="mt-2 text-gray-600">
          Schedule and manage candidate interviews.
        </p>

        {message && (
          <div className="mt-6 rounded-lg bg-green-100 p-4 text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-800">
            {error}
          </div>
        )}

        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

          <h2 className="text-xl font-semibold text-gray-900">
            Schedule New Interview
          </h2>

          <form onSubmit={scheduleInterview} className="mt-6 space-y-5">

            <div>
              <label className="block font-medium text-gray-800">
                Select Candidate & Job
              </label>

              <select
                value={applicationId}
                onChange={(event) =>
                  setApplicationId(event.target.value)
                }
                required
                disabled={loading || availableApplications.length === 0}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
              >
                <option value="" className="text-gray-900">
                  Choose an application
                </option>

                {availableApplications.map((application) => (
                  <option
                    key={application.id}
                    value={application.id}
                    className="text-gray-900"
                  >
                    {application.candidate.user.name} — {application.job.title}
                  </option>
                ))}
              </select>

              {!loading && availableApplications.length === 0 && (
                <p className="mt-2 text-sm text-gray-600">
                  No applications available for scheduling.
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-gray-800">
                Interview Date & Time
              </label>

              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) =>
                  setScheduledAt(event.target.value)
                }
                min={minDateTime}
                required
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-800">
                Interview Mode
              </label>

              <select
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
              >
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline</option>
              </select>
            </div>

            {mode === "ONLINE" && (
              <div>
                <label className="block font-medium text-gray-800">
                  Meeting Link
                </label>

                <input
                  type="url"
                  value={meetingLink}
                  onChange={(event) =>
                    setMeetingLink(event.target.value)
                  }
                  placeholder="https://meet.google.com/..."
                  required
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-400"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving || loading || availableApplications.length === 0}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {saving ? "Scheduling..." : "Schedule Interview"}
            </button>

          </form>
        </section>

        <section className="mt-10">

          <h2 className="text-2xl font-semibold text-gray-900">
            Scheduled Interviews
          </h2>

          {loading ? (
            <p className="mt-5 text-gray-600">
              Loading interviews...
            </p>
          ) : interviews.length === 0 ? (
            <p className="mt-5 rounded-xl bg-white p-6 text-gray-600">
              No interviews scheduled yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-5">

              {interviews.map((interview) => (
                <article
                  key={interview.id}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-semibold text-gray-900">
                    {interview.application.candidate.user.name}
                  </h3>

                  <p className="mt-1 text-gray-700">
                    {interview.application.candidate.user.email}
                  </p>

                  <p className="mt-3 font-medium text-gray-900">
                    {interview.application.job.title}
                  </p>

                  <p className="mt-2 text-sm text-gray-700">
                    Date:{" "}
                    {new Date(interview.scheduledAt).toLocaleString()}
                  </p>

                  <p className="mt-1 text-sm text-gray-700">
                    Mode: {interview.mode}
                  </p>

                  <p className="mt-1 text-sm text-gray-700">
                    Status: {interview.status}
                  </p>

                  {interview.meetingLink && (
                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-blue-700 underline"
                    >
                      Open Meeting Link
                    </a>
                  )}
                </article>
              ))}

            </div>
          )}

        </section>
      </div>
    </main>
  );
}
