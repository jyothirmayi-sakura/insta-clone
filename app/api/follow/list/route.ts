import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/follow/list?username=Luffy&type=followers|following
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const type = searchParams.get("type");

    if (!username) {
      return NextResponse.json(
        { error: "Username is required." },
        { status: 400 }
      );
    }

    if (type !== "followers" && type !== "following") {
      return NextResponse.json(
        { error: "Type must be followers or following." },
        { status: 400 }
      );
    }

    const profileUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!profileUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    const userSelect = {
      id: true,
      username: true,
      profileImage: true,
      bio: true,
    };

    let users;

    if (type === "followers") {
      const rows = await prisma.follow.findMany({
        where: { followingId: profileUser.id },
        orderBy: { createdAt: "desc" },
        take: 100,
        select: { follower: { select: userSelect } },
      });
      users = rows.map((row) => row.follower);
    } else {
      const rows = await prisma.follow.findMany({
        where: { followerId: profileUser.id },
        orderBy: { createdAt: "desc" },
        take: 100,
        select: { following: { select: userSelect } },
      });
      users = rows.map((row) => row.following);
    }

    return NextResponse.json({ users });
  } catch (error) {
    console.error("FOLLOW LIST ERROR:", error);

    return NextResponse.json(
      { error: "Failed to load the list." },
      { status: 500 }
    );
  }
}