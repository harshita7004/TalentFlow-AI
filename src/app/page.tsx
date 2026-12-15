
"use client";

import { useEffect, useState } from "react";

type Candidate = {
  id: string;
  phone: string | null;
  skills: string[];
  education: string | null;
  experience: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
  applications: {
    id: string;
  }[];
};

type Job = {
  id: string;
  title: string;
  description: string;
  location: string | null;
  employmentType: string | null;
  status: string;
  _count: {
    applications: number;
  };
};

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
  interview: {
    id: string;
    status: string;
  } | null;
};

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const menu = [
    ["▦", "Overview"],
    ["♙", "Candidates"],
    ["▤", "Job Openings"],
    ["▣", "Applications"],
    ["◷", "Interviews"],
  ];

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [candidateRes, jobRes, applicationRes] =
        await Promise.all([
          fetch("/api/candidates"),
          fetch("/api/jobs"),
          fetch("/api/applications"),
        ]);

      if (!candidateRes.ok || !jobRes.ok || !applicationRes.ok) {
        throw new Error("Unable to load dashboard data. Check your API routes.");
      }

      const [candidateData, jobData, applicationData] =
        await Promise.all([
          candidateRes.json(),
          jobRes.json(),
          applicationRes.json(),
        ]);
setCandidates(candidateData.candidates ?? []);
setJobs(jobData.jobs ?? []);
setApplications(applicationData.applications ?? []);

    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const activeJobs = jobs.filter((job) => job.status === "OPEN");

  const interviews = applications.filter(
    (application) => application.interview?.status === "SCHEDULED"
  );

  const filteredCandidates = candidates.filter((candidate) =>
    `${candidate.user.name} ${candidate.user.email} ${candidate.skills.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stats = [
    {
      label: "Total Candidates",
      value: candidates.length,
      icon: "♙",
    },
    {
      label: "Active Jobs",
      value: activeJobs.length,
      icon: "▤",
    },
    {
      label: "Applications",
      value: applications.length,
      icon: "▣",
    },
    {
      label: "Scheduled Interviews",
      value: interviews.length,
      icon: "◷",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800 md:flex">

      {/* SIDEBAR */}
      <aside className="bg-[#19172f] p-6 text-white md:min-h-screen md:w-64 md:shrink-0">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500 text-2xl font-bold">
            T
          </div>
          <div>
            <h1 className="text-xl font-bold">TalentFlow AI</h1>
            <p className="text-xs text-violet-300">Recruitment Platform</p>
          </div>
        </div>

        <p className="mb-4 text-xs uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
          {menu.map(([icon, label]) => (
            <button
              key={label}
              onClick={() => setActive(label)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${
                active === label
                  ? "bg-violet-600 text-white"
                  : "text-slate-300 hover:bg-white/10"
              }`}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-10 hidden rounded-xl border border-white/10 bg-white/5 p-4 md:block">
          <p className="font-semibold">Smart Recruitment</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Manage hiring workflows with intelligent candidate screening.
          </p>
        </div>

        <div className="mt-10 hidden border-t border-white/10 pt-6 md:block">
          <p className="text-sm font-semibold">HR Administrator</p>
          <p className="mt-1 text-xs text-slate-400">TalentFlow Workspace</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-5 md:p-9">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              Workspace / {active}
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              {active === "Overview" ? "Recruitment Overview" : active}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Live recruitment activity from your database.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            {loading ? "Loading..." : "↻ Refresh Data"}
          </button>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <p className="mt-1 text-xs">
              Check that PostgreSQL and the Next.js server are running.
            </p>
          </div>
        )}

        {loading && (
          <div className="mb-6 rounded-xl bg-white p-5 text-sm text-slate-500 shadow-sm">
            Loading TalentFlow AI data...
          </div>
        )}

        {/* STATISTICS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <span className="rounded-xl bg-violet-50 p-3 text-xl text-violet-600">
                  {stat.icon}
                </span>
              </div>
              <h3 className="mt-5 text-3xl font-bold">
                {loading ? "—" : stat.value}
              </h3>
              <p className="mt-2 text-xs text-slate-400">
                Live database count
              </p>
            </div>
          ))}
        </section>

        {/* CANDIDATES */}
        {(active === "Overview" || active === "Candidates") && (
          <section className="mt-7 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold">Candidates</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Registered candidate profiles
                </p>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidates..."
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-violet-500 sm:w-64"
              />
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-4">Candidate</th>
                    <th className="pb-4">Email</th>
                    <th className="pb-4">Skills</th>
                    <th className="pb-4">Applications</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr key={candidate.id} className="border-b border-slate-50">
                      <td className="py-5 font-semibold">
                        {candidate.user.name}
                      </td>
                      <td className="py-5 text-slate-500">
                        {candidate.user.email}
                      </td>
                      <td className="py-5 text-slate-500">
                        {candidate.skills.length
                          ? candidate.skills.join(", ")
                          : "Not added"}
                      </td>
                      <td className="py-5 font-semibold text-violet-600">
                        {candidate.applications?.length ?? 0}
                      </td>
                    </tr>
                  ))}

                  {!loading && filteredCandidates.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        No candidates found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* JOB OPENINGS */}
        {(active === "Overview" || active === "Job Openings") && (
          <section className="mt-7 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Job Openings</h3>
            <p className="mt-1 text-sm text-slate-500">
              Jobs stored in the database
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-slate-100 p-5 hover:border-violet-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold">{job.title}</h4>
                    <span className="rounded-full bg-violet-50 px-2 py-1 text-xs text-violet-700">
                      {job.status}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {job.location || "Location not specified"}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {job.employmentType || "Employment type not specified"}
                  </p>

                  <div className="mt-5 text-xs font-semibold text-violet-600">
                    {job._count.applications} applicants
                  </div>
                </div>
              ))}

              {!loading && jobs.length === 0 && (
                <p className="text-sm text-slate-400">
                  No jobs available yet.
                </p>
              )}
            </div>
          </section>
        )}

        {/* APPLICATIONS */}
        {(active === "Overview" || active === "Applications") && (
          <section className="mt-7 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Recent Applications</h3>
            <p className="mt-1 text-sm text-slate-500">
              Candidate applications and their current status
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-4">Candidate</th>
                    <th className="pb-4">Job Position</th>
                    <th className="pb-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr key={application.id} className="border-b border-slate-50">
                      <td className="py-5 font-semibold">
                        {application.candidate.user.name}
                      </td>
                      <td className="py-5 text-slate-500">
                        {application.job.title}
                      </td>
                      <td className="py-5">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {application.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {!loading && applications.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400">
                        No applications available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* INTERVIEWS */}
        {active === "Interviews" && (
          <section className="mt-7 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Scheduled Interviews</h3>
            <div className="mt-5 space-y-3">
              {interviews.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <p className="font-semibold">
                    {application.candidate.user.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {application.job.title}
                  </p>
                  <p className="mt-2 text-xs text-violet-600">
                    {application.interview?.status}
                  </p>
                </div>
              ))}

              {!loading && interviews.length === 0 && (
                <p className="text-sm text-slate-400">
                  No scheduled interviews.
                </p>
              )}
            </div>
          </section>
        )}

        <footer className="mt-8 pb-4 text-center text-xs text-slate-400">
          © 2026 TalentFlow AI. Intelligent Recruitment Management.
        </footer>
      </main>
    </div>
  );
}