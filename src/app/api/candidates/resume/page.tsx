
"use client";

import { useEffect, useState } from "react";

type Resume = {
  id: string;
  fileName: string;
  uploadedAt: string;
};

export default function CandidateResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadResumes() {
    try {
      const response = await fetch("/api/resumes");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load resumes.");
      }

      setResumes(data.resumes ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load resumes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  async function uploadResume() {
    if (!file) {
      setError("Please select a PDF resume first.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/resumes", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Resume upload failed.");
      }

      setMessage(data.message);
      setFile(null);
      await loadResumes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900">
          My Resume
        </h1>

        <p className="mt-2 text-gray-600">
          Upload your latest resume to help recruiters review your profile.
        </p>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            Upload Resume
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            PDF format only. Maximum file size: 5 MB.
          </p>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="mt-5 block w-full text-sm text-gray-700"
          />

          {file && (
            <p className="mt-3 text-sm text-gray-600">
              Selected: {file.name}
            </p>
          )}

          <button
            onClick={uploadResume}
            disabled={!file || uploading}
            className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {uploading ? "Uploading..." : "Upload Resume"}
          </button>

          {message && (
            <p className="mt-4 rounded-lg bg-green-100 p-3 text-green-800">
              {message}
            </p>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
              {error}
            </p>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            Uploaded Resumes
          </h2>

          {loading ? (
            <p className="mt-4 text-gray-500">Loading resumes...</p>
          ) : resumes.length === 0 ? (
            <p className="mt-4 text-gray-500">
              No resumes uploaded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {resume.fileName}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Uploaded: {new Date(resume.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <a
                    href={`/api/resumes/${resume.id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    View Resume
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
