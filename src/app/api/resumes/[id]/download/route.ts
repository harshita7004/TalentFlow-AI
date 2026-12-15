
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { readFile } from "fs/promises";
import path from "path";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("talentflow_token")?.value;
    const secret = process.env.AUTH_SECRET;

    if (!token || !secret) {
      return NextResponse.json(
        { message: "Please login." },
        { status: 401 }
      );
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (!payload.sub) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { candidateProfile: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const { id } = await params;

    const resume = await prisma.resume.findUnique({
      where: { id },
      include: {
        candidate: {
          include: {
            applications: {
              include: {
                job: true,
              },
            },
          },
        },
      },
    });

    if (!resume) {
      return NextResponse.json(
        { message: "Resume not found." },
        { status: 404 }
      );
    }

    const isOwner =
      user.role === "CANDIDATE" &&
      resume.candidate.userId === user.id;

    const isAdmin = user.role === "ADMIN";

    const isAuthorizedRecruiter =
      user.role === "RECRUITER" &&
      resume.candidate.applications.some(
        (application) => application.job.createdById === user.id
      );

    if (!isOwner && !isAdmin && !isAuthorizedRecruiter) {
      return NextResponse.json(
        { message: "You are not authorized to access this resume." },
        { status: 403 }
      );
    }

    // Accept only server-generated UUID PDF filenames.
    const storedFileName = resume.fileUrl;

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/i.test(
        storedFileName
      )
    ) {
      return NextResponse.json(
        { message: "Invalid resume file reference. Please upload again." },
        { status: 400 }
      );
    }

    const storageDirectory = path.resolve(
      process.cwd(),
      "storage",
      "resumes"
    );

    const filePath = path.resolve(
      storageDirectory,
      storedFileName
    );

    if (path.dirname(filePath) !== storageDirectory) {
      return NextResponse.json(
        { message: "Invalid file path." },
        { status: 400 }
      );
    }

    let file: Buffer;

    try {
      file = await readFile(filePath);
    } catch {
      return NextResponse.json(
        { message: "Resume file not found. Please upload again." },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(resume.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Resume download error:", error);

    return NextResponse.json(
      { message: "Unable to download resume." },
      { status: 500 }
    );
  }
}
