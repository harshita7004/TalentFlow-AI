
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = [
  "APPLIED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "HIRED",
] as const;

async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("talentflow_token")?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (!payload.sub) return null;

    return await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { candidateProfile: true },
    });
  } catch {
    return null;
  }
}

// GET: Candidate sees own applications; Recruiter/Admin see received applications
export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    let where = {};

    if (user.role === "CANDIDATE") {
      if (!user.candidateProfile) {
        return NextResponse.json(
          { message: "Candidate profile not found." },
          { status: 404 }
        );
      }

      where = { candidateId: user.candidateProfile.id };
    } else if (user.role === "RECRUITER") {
      where = { job: { createdById: user.id } };
    } else if (user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Access denied." },
        { status: 403 }
      );
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        candidate: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        job: true,
        interview: true,
      },
      orderBy: { appliedAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error("Applications GET error:", error);
    return NextResponse.json(
      { message: "Unable to fetch applications." },
      { status: 500 }
    );
  }
}

// POST: Candidate submits an application
export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    if (user.role !== "CANDIDATE" || !user.candidateProfile) {
      return NextResponse.json(
        { message: "Only registered candidates can apply." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { jobId } = body;

    if (typeof jobId !== "string" || !jobId.trim()) {
      return NextResponse.json(
        { message: "Valid Job ID is required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { id: true, status: true },
    });

    if (!job || job.status !== "OPEN") {
      return NextResponse.json(
        { message: "Job is not available." },
        { status: 404 }
      );
    }

    const application = await prisma.application.create({
      data: {
        candidateId: user.candidateProfile.id,
        jobId: job.id,
      },
    });

    return NextResponse.json(
      { message: "Application submitted successfully.", application },
      { status: 201 }
    );
  } catch (error) {
    console.error("Applications POST error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "You have already applied for this job." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to submit application." },
      { status: 500 }
    );
  }
}

// PATCH: Recruiter/Admin updates application status
export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    if (!["RECRUITER", "ADMIN"].includes(user.role)) {
      return NextResponse.json(
        { message: "Recruiter access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { applicationId, status } = body;

    if (
      typeof applicationId !== "string" ||
      !applicationId.trim() ||
      typeof status !== "string" ||
      !VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])
    ) {
      return NextResponse.json(
        { message: "Valid application ID and status are required." },
        { status: 400 }
      );
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });

    if (!application) {
      return NextResponse.json(
        { message: "Application not found." },
        { status: 404 }
      );
    }

    if (
      user.role !== "ADMIN" &&
      application.job.createdById !== user.id
    ) {
      return NextResponse.json(
        { message: "You cannot update this application." },
        { status: 403 }
      );
    }

    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: status as (typeof VALID_STATUSES)[number],
      },
    });

    return NextResponse.json({
      message: "Application status updated successfully.",
      application: updatedApplication,
    });
  } catch (error) {
    console.error("Application PATCH error:", error);
    return NextResponse.json(
      { message: "Unable to update application status." },
      { status: 500 }
    );
  }
}
