
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { readFile } from "fs/promises";
import path from "path";
import pdfParse from "pdf-parse";

const skillList = [
  "AWS", "Azure", "GCP", "Docker", "Kubernetes",
  "Jenkins", "GitHub Actions", "Terraform", "Linux",
  "Python", "Java", "JavaScript", "TypeScript",
  "React", "Next.js", "Node.js", "SQL", "PostgreSQL",
  "MongoDB", "CI/CD", "Prometheus", "Grafana",
  "Ansible", "Git", "Maven", "SonarQube",
];

async function getRecruiter() {
  const cookieStore = await cookies();
  const token = cookieStore.get("talentflow_token")?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) {
    console.error("Screening auth: token or AUTH_SECRET missing");
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (!payload.sub) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !["RECRUITER", "ADMIN"].includes(user.role)) {
      return null;
    }

    return user;
  } catch (error) {
    console.error("Screening JWT verification failed:", error);
    return null;
  }
}

export async function GET() {
  try {
    const recruiter = await getRecruiter();

    if (!recruiter) {
      return NextResponse.json(
        { message: "Recruiter login required." },
        { status: 401 }
      );
    }

    const applications = await prisma.application.findMany({
      where: {
        job: { createdById: recruiter.id },
        candidate: { resumes: { some: {} } },
      },
      include: {
        candidate: {
          include: {
            user: true,
            resumes: {
              orderBy: { uploadedAt: "desc" },
              take: 1,
            },
          },
        },
        job: true,
      },
      orderBy: { appliedAt: "desc" },
    });

    const results = applications.flatMap((application) => {
      const resume = application.candidate.resumes[0];

      if (!resume) return [];

      return [{
        applicationId: application.id,
        candidateName: application.candidate.user.name,
        candidateEmail: application.candidate.user.email,
        jobId: application.job.id,
        jobTitle: application.job.title,
        jobDescription: application.job.description,
        status: application.status,
        resumeId: resume.id,
        resumeName: resume.fileName,
        uploadedAt: resume.uploadedAt,
      }];
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Screening list error:", error);

    return NextResponse.json(
      { message: "Unable to load candidates." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const recruiter = await getRecruiter();

    if (!recruiter) {
      return NextResponse.json(
        { message: "Recruiter login required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { resumeId, jobId } = body;

    if (typeof resumeId !== "string" || typeof jobId !== "string") {
      return NextResponse.json(
        { message: "Resume ID and Job ID are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findFirst({
      where: { id: jobId, createdById: recruiter.id },
    });

    if (!job) {
      return NextResponse.json(
        { message: "Job not found or access denied." },
        { status: 404 }
      );
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: { candidate: { include: { user: true } } },
    });

    if (!resume) {
      return NextResponse.json(
        { message: "Resume not found." },
        { status: 404 }
      );
    }

    const application = await prisma.application.findFirst({
      where: {
        candidateId: resume.candidateId,
        jobId,
      },
    });

    if (!application) {
      return NextResponse.json(
        { message: "Candidate has not applied for this job." },
        { status: 400 }
      );
    }

    const fileName = path.basename(resume.fileUrl);

    if (!fileName || fileName !== resume.fileUrl) {
      return NextResponse.json(
        { message: "Invalid resume file reference." },
        { status: 400 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "storage",
      "resumes",
      fileName
    );

    const buffer = await readFile(filePath);
    const extracted = await pdfParse(buffer);
    const resumeText = extracted.text.toLowerCase();

    if (!resumeText.trim()) {
      return NextResponse.json(
        { message: "No readable text found. Please upload a text-based PDF." },
        { status: 422 }
      );
    }

    const jobText = `${job.title} ${job.description}`.toLowerCase();

    const requiredSkills = skillList.filter((skill) =>
      jobText.includes(skill.toLowerCase())
    );

    if (requiredSkills.length === 0) {
      return NextResponse.json(
        { message: "No supported technical skills found in this job description." },
        { status: 422 }
      );
    }

    const matchedSkills = requiredSkills.filter((skill) =>
      resumeText.includes(skill.toLowerCase())
    );

    const missingSkills = requiredSkills.filter(
      (skill) => !matchedSkills.includes(skill)
    );

    const score = Math.round(
      (matchedSkills.length / requiredSkills.length) * 100
    );

    return NextResponse.json({
      message: "Resume screening completed.",
      candidateName: resume.candidate.user.name,
      jobTitle: job.title,
      score,
      matchedSkills,
      missingSkills,
      totalRequiredSkills: requiredSkills.length,
      screeningType: "Rule-based keyword matching",
      recommendation:
        score >= 70
          ? "Strong skill match — recruiter review recommended."
          : score >= 40
          ? "Moderate skill match — manual review recommended."
          : "Low skill match — manual review recommended.",
    });
  } catch (error) {
    console.error("Resume screening error:", error);

    return NextResponse.json(
      { message: "Screening failed. Check the uploaded PDF and storage." },
      { status: 500 }
    );
  }
}
