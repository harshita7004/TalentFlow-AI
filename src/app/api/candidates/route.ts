
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const candidates = await prisma.candidateProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        applications: {
          include: {
            job: true,
          },
        },
        resumes: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ candidates });
  } catch (error) {
    console.error("Candidates GET error:", error);
    return NextResponse.json(
      { error: "Unable to fetch candidates" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { userId, phone, skills, education, experience } =
      await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Candidate account not found" },
        { status: 404 }
      );
    }

    const candidate = await prisma.candidateProfile.upsert({
      where: { userId },
      update: { phone, skills, education, experience },
      create: {
        userId,
        phone,
        skills: Array.isArray(skills) ? skills : [],
        education,
        experience,
      },
    });

    return NextResponse.json({ candidate }, { status: 201 });
  } catch (error) {
    console.error("Candidates POST error:", error);
    return NextResponse.json(
      { error: "Unable to save candidate profile" },
      { status: 500 }
    );
  }
}
