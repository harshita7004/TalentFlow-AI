
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: Fetch all jobs
export async function GET() {
  try {
    const jobs = await prisma.job.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Fetch jobs error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch jobs" },
      { status: 500 }
    );
  }
}

// POST: Create a new job
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      title,
      description,
      location,
      employmentType,
      createdById,
    } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof createdById !== "string" ||
      !createdById.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Title, description and createdById are required",
        },
        { status: 400 }
      );
    }

    const recruiter = await prisma.user.findUnique({
      where: { id: createdById },
    });

    if (!recruiter) {
      return NextResponse.json(
        { success: false, message: "Recruiter user not found" },
        { status: 404 }
      );
    }

    const job = await prisma.job.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        location: typeof location === "string" ? location : null,
        employmentType:
          typeof employmentType === "string" ? employmentType : null,
        createdById,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Job created successfully",
        job,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create job error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create job" },
      { status: 500 }
    );
  }
}
