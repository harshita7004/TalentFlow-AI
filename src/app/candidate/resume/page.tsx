
"use client";

import { useEffect, useRef, useState } from "react";

type Resume = {
  id: string;
  fileName: string;
  uploadedAt: string;
};

export default function CandidateResumePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadResumes() {
    try {
      const response = await fetch("/api/resumes", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load resumes.");
      }

      setResumes(data.resumes ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load resumes."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0] ?? null;

    setError("");
    setMessage("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setError("Please select a valid PDF file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setFile(null);
      setError("PDF size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function uploadResume() {
    if (!file || uploading) return;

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

      setMessage(data.message || "Resume uploaded successfully!");
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadResumes();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed."
      );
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
          Upload your latest resume for recruiters to review.
        </p>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">

          <h2 className="text-xl font-semibold text-gray-900">
            Upload Resume
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            PDF format only. Maximum file size: 5 MB.
          </p>


<input
  ref={fileInputRef}
  type="file"
  accept="application/pdf,.pdf"
  onChange={handleFileChange}
  disabled={uploading}
  className="mt-5 block w-full cursor-pointer rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 p-4 text-sm text-gray-700 transition hover:border-blue-600 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500
  file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-600 file:px-5 file:py-3 file:font-semibold file:text-white hover:file:bg-blue-700"
/>


          {file && (
            <div className="mt-4 rounded-lg bg-blue-50 p-3">
              <p className="font-medium text-blue-800">
                Selected Resume
              </p>
              <p className="mt-1 break-all text-sm text-blue-700">
                {file.name}
              </p>
              <p className="mt-1 text-xs text-blue-600">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={uploadResume}
            disabled={!file || uploading}
            className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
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
            <p className="mt-4 text-gray-500">
              Loading resumes...
            </p>
          ) : resumes.length === 0 ? (
            <p className="mt-4 text-gray-500">
              No resumes uploaded yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-4"
                >
                  <div className="min-w-0">
                    <p className="break-all font-medium text-gray-800">
                      {resume.fileName}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Uploaded:{" "}
                      {new Date(resume.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <a
                    href={`/api/resumes/${resume.id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-lg bg-blue-50 px-4 py-2 font-medium text-blue-700 hover:bg-blue-100"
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
