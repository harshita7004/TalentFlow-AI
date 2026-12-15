
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

async function getRecruiter() {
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

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !["RECRUITER", "ADMIN"].includes(user.role)) {
      return null;
    }

    return user;
  } catch {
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

    const interviews = await prisma.interview.findMany({
      where: {
        application: {
          job: { createdById: recruiter.id },
        },
      },
      include: {
        application: {
          include: {
            candidate: {
              include: { user: true },
            },
            job: true,
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return NextResponse.json({ interviews });
  } catch (error) {
    console.error("Interview GET error:", error);
    return NextResponse.json(
      { message: "Unable to load interviews." },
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
    const { applicationId, scheduledAt, mode, meetingLink } = body;

    if (
      typeof applicationId !== "string" ||
      typeof scheduledAt !== "string"
    ) {
      return NextResponse.json(
        { message: "Application and interview date are required." },
        { status: 400 }
      );
    }

    const interviewDate = new Date(scheduledAt);

    if (
      Number.isNaN(interviewDate.getTime()) ||
      interviewDate <= new Date()
    ) {
      return NextResponse.json(
        { message: "Please select a valid future date and time." },
        { status: 400 }
      );
    }

    if (!["ONLINE", "OFFLINE"].includes(mode)) {
      return NextResponse.json(
        { message: "Select Online or Offline interview mode." },
        { status: 400 }
      );
    }

    if (
      mode === "ONLINE" &&
      (typeof meetingLink !== "string" || !meetingLink.trim())
    ) {
      return NextResponse.json(
        { message: "Meeting link is required for online interviews." },
        { status: 400 }
      );
    }

    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        job: { createdById: recruiter.id },
      },
    });

    if (!application) {
      return NextResponse.json(
        { message: "Application not found or access denied." },
        { status: 404 }
      );
    }

    const existing = await prisma.interview.findUnique({
      where: { applicationId },
    });

    if (existing) {
      return NextResponse.json(
        { message: "An interview already exists for this application." },
        { status: 409 }
      );
    }

    const interview = await prisma.interview.create({
      data: {
        applicationId,
        scheduledAt: interviewDate,
        mode,
        meetingLink: mode === "ONLINE" ? meetingLink.trim() : null,
        status: "SCHEDULED",
      },
    });

    return NextResponse.json(
      {
        message: "Interview scheduled successfully.",
        interview,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Interview POST error:", error);
    return NextResponse.json(
      { message: "Unable to schedule interview." },
      { status: 500 }
    );
  }
}
