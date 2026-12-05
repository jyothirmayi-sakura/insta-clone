import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

async function getCurrentUserId() {
  const session = await getServerSession(authOptions);

  const email = session?.user?.email;
  const username = session?.user?.name;

  if (email) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    return user?.id ?? null;
  }

  if (username) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });
    return user?.id ?? null;
  }

  return null;
}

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

    let users: {
      id: string;
      username: string;
      profileImage: string | null;
      bio: string | null;
    }[];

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

    const currentUserId = await getCurrentUserId();
    const userIds = users.map((user) => user.id);

    let followedByMe = new Set<string>();
    let followingMe = new Set<string>();

    if (currentUserId && userIds.length > 0) {
      const [iFollow, followMe] = await Promise.all([
        prisma.follow.findMany({
          where: {
            followerId: currentUserId,
            followingId: { in: userIds },
          },
          select: { followingId: true },
        }),
        prisma.follow.findMany({
          where: {
            followingId: currentUserId,
            followerId: { in: userIds },
          },
          select: { followerId: true },
        }),
      ]);

      followedByMe = new Set(iFollow.map((row) => row.followingId));
      followingMe = new Set(followMe.map((row) => row.followerId));
    }

    return NextResponse.json({
      viewerLoggedIn: Boolean(currentUserId),
      users: users.map((user) => ({
        ...user,
        isSelf: user.id === currentUserId,
        isFollowing: followedByMe.has(user.id),
        followsYou: followingMe.has(user.id),
      })),
    });
  } catch (error) {
    console.error("FOLLOW LIST ERROR:", error);

    return NextResponse.json(
      { error: "Failed to load the list." },
      { status: 500 }
    );
  }
}