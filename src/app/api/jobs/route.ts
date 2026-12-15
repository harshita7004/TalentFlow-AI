
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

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
    });
  } catch {
    return null;
  }
}

// GET: Fetch available jobs
export async function GET() {
  try {
    const jobs = await prisma.job.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      totalJobs: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("GET Jobs Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch jobs." },
      { status: 500 }
    );
  }
}

// POST: Only recruiters and admins can create jobs
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    if (!["RECRUITER", "ADMIN"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Recruiter access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      title,
      description,
      location,
      employmentType,
    } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Title and description are required.",
        },
        { status: 400 }
      );
    }

    const job = await prisma.job.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        location: typeof location === "string" ? location.trim() : null,
        employmentType:
          typeof employmentType === "string"
            ? employmentType.trim()
            : null,
        createdById: user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Job created successfully.",
        job,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Job Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create job." },
      { status: 500 }
    );
  }
}
