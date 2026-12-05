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

// GET /api/users/search?q=zo
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().slice(0, 50);

    const currentUserId = await getCurrentUserId();

    if (q.length === 0) {
      return NextResponse.json({
        viewerLoggedIn: Boolean(currentUserId),
        users: [],
      });
    }

    const users = await prisma.user.findMany({
      where: {
        username: {
          contains: q,
          mode: "insensitive",
        },
      },
      orderBy: { username: "asc" },
      take: 20,
      select: {
        id: true,
        username: true,
        profileImage: true,
        bio: true,
        _count: { select: { followers: true } },
      },
    });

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
        id: user.id,
        username: user.username,
        profileImage: user.profileImage,
        bio: user.bio,
        followersCount: user._count.followers,
        isSelf: user.id === currentUserId,
        isFollowing: followedByMe.has(user.id),
        followsYou: followingMe.has(user.id),
      })),
    });
  } catch (error) {
    console.error("USER SEARCH ERROR:", error);

    return NextResponse.json(
      { error: "Failed to search users." },
      { status: 500 }
    );
  }
}