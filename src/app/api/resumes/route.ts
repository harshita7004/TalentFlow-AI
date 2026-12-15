
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

async function getCandidate() {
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
      include: { candidateProfile: true },
    });

    if (user?.role !== "CANDIDATE" || !user.candidateProfile) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const user = await getCandidate();

    if (!user?.candidateProfile) {
      return NextResponse.json(
        { message: "Please login as a candidate." },
        { status: 401 }
      );
    }

    const resumes = await prisma.resume.findMany({
      where: { candidateId: user.candidateProfile.id },
      orderBy: { uploadedAt: "desc" },
      select: {
        id: true,
        fileName: true,
        uploadedAt: true,
        fileUrl: true,
      },
    });

    return NextResponse.json({ resumes });
  } catch (error) {
    console.error("Resume fetch error:", error);

    return NextResponse.json(
      { message: "Unable to fetch resumes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getCandidate();

  if (!user?.candidateProfile) {
    return NextResponse.json(
      { message: "Please login as a candidate." },
      { status: 401 }
    );
  }

  let savedPath: string | null = null;

  try {
    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { message: "Please select a PDF resume." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { message: "Only PDF files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "File size must be 5 MB or less." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    // Verify actual PDF file signature.
    if (bytes.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json(
        { message: "Invalid PDF file." },
        { status: 400 }
      );
    }

    const storageDirectory = path.join(
      process.cwd(),
      "storage",
      "resumes"
    );

    await mkdir(storageDirectory, { recursive: true });

    const storedFileName = `${randomUUID()}.pdf`;
    savedPath = path.join(storageDirectory, storedFileName);

    await writeFile(savedPath, bytes);

    const resume = await prisma.resume.create({
      data: {
        candidateId: user.candidateProfile.id,
        fileName: file.name,
        fileUrl: storedFileName,
      },
      select: {
        id: true,
        fileName: true,
        fileUrl: true,
        uploadedAt: true,
      },
    });

    return NextResponse.json(
      {
        message: "Resume uploaded successfully!",
        resume,
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedPath) {
      await unlink(savedPath).catch(() => {});
    }

    console.error("Resume upload error:", error);

    return NextResponse.json(
      { message: "Resume upload failed. Please try again." },
      { status: 500 }
    );
  }
}
