
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "../../../../lib/prisma";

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

// GET: Fetch one public job
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const job = await prisma.job.findFirst({
      where: {
        id,
        status: "OPEN",
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job });
  } catch (error) {
    console.error("GET Job Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch job" },
      { status: 500 }
    );
  }
}

// PATCH: Only the job owner or admin can update
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const existingJob = await prisma.job.findFirst({
      where: {
        id,
        ...(user.role === "ADMIN"
          ? {}
          : { createdById: user.id }),
      },
    });

    if (!existingJob) {
      return NextResponse.json(
        { success: false, message: "Job not found or access denied." },
        { status: 404 }
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const allowedFields = [
      "title",
      "description",
      "location",
      "employmentType",
      "status",
    ] as const;

    const data: Record<string, string | null> = {};

    for (const field of allowedFields) {
      if (field in body) {
        const value = body[field];

        if (
          typeof value !== "string" ||
          (["title", "description"].includes(field) && !value.trim()) ||
          (field === "status" &&
            !["OPEN", "CLOSED", "DRAFT"].includes(value))
        ) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        data[field] = value.trim();
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided." },
        { status: 400 }
      );
    }

    const job = await prisma.job.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    console.error("PATCH Job Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update job." },
      { status: 500 }
    );
  }
}

// DELETE: Only the job owner or admin can delete
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const existingJob = await prisma.job.findFirst({
      where: {
        id,
        ...(user.role === "ADMIN"
          ? {}
          : { createdById: user.id }),
      },
    });

    if (!existingJob) {
      return NextResponse.json(
        { success: false, message: "Job not found or access denied." },
        { status: 404 }
      );
    }

    const applicationCount = await prisma.application.count({
      where: { jobId: id },
    });

    if (applicationCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This job has applications and cannot be deleted. Close the job instead.",
        },
        { status: 409 }
      );
    }

    await prisma.job.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE Job Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete job." },
      { status: 500 }
    );
  }
}
