import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  const email = session?.user?.email;
  const username = session?.user?.name;

  if (email) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, username: true },
    });
  }

  if (username) {
    return prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true },
    });
  }

  return null;
}

// GET /api/follow?username=Luffy
export async function GET(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
      return NextResponse.json(
        { error: "Username is required." },
        { status: 400 }
      );
    }

    const profileUser = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        _count: {
          select: { followers: true, following: true },
        },
      },
    });

    if (!profileUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: profileUser.id,
        },
      },
    });

    return NextResponse.json({
      following: Boolean(existingFollow),
      followersCount: profileUser._count.followers,
      followingCount: profileUser._count.following,
      isOwnProfile: currentUser.id === profileUser.id,
    });
  } catch (error) {
    console.error("GET FOLLOW ERROR:", error);

    return NextResponse.json(
      {
        error: "Failed to load follow information.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// POST /api/follow
export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const username = body?.username;

    if (!username || typeof username !== "string") {
      return NextResponse.json(
        { error: "Username is required." },
        { status: 400 }
      );
    }

    const profileUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true },
    });

    if (!profileUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    if (profileUser.id === currentUser.id) {
      return NextResponse.json(
        { error: "You cannot follow yourself." },
        { status: 400 }
      );
    }

    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: profileUser.id,
        },
      },
    });

    let following: boolean;

    if (existingFollow) {
      await prisma.follow.delete({ where: { id: existingFollow.id } });
      following = false;
    } else {
      await prisma.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: profileUser.id,
        },
      });
      following = true;
    }

    const counts = await prisma.user.findUnique({
      where: { id: profileUser.id },
      select: {
        _count: {
          select: { followers: true, following: true },
        },
      },
    });

    return NextResponse.json({
      following,
      followersCount: counts?._count.followers ?? 0,
      followingCount: counts?._count.following ?? 0,
    });
  } catch (error) {
    console.error("POST FOLLOW ERROR:", error);

    return NextResponse.json(
      {
        error: "Failed to update follow status.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}