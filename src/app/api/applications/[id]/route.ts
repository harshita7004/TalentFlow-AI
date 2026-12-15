
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@/generated/prisma/client";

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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recruiter = await getRecruiter();

    if (!recruiter) {
      return NextResponse.json(
        { message: "Recruiter login required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (
      typeof status !== "string" ||
      !Object.values(ApplicationStatus).includes(
        status as ApplicationStatus
      )
    ) {
      return NextResponse.json(
        { message: "Invalid application status." },
        { status: 400 }
      );
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        id,
        ...(recruiter.role === "ADMIN"
          ? {}
          : { job: { createdById: recruiter.id } }),
      },
    });

    if (!existingApplication) {
      return NextResponse.json(
        { message: "Application not found or access denied." },
        { status: 404 }
      );
    }

    const application = await prisma.application.update({
      where: { id },
      data: { status: status as ApplicationStatus },
    });

    return NextResponse.json({
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Application PATCH error:", error);

    return NextResponse.json(
      { message: "Unable to update application." },
      { status: 500 }
    );
  }
}
