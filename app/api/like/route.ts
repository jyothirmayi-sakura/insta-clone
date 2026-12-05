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
      select: { id: true },
    });
  }

  if (username) {
    return prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });
  }

  return null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId");

    if (!postId) {
      return NextResponse.json(
        { error: "postId is required" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        _count: {
          select: {
            likes: true,
          },
        },
        likes: {
          where: {
            userId: user.id,
          },
          select: {
            id: true,
          },
          take: 1,
        },
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      liked: post.likes.length > 0,
      count: post._count.likes,
    });
  } catch (error) {
    console.error("GET /api/like failed:", error);

    return NextResponse.json(
      { error: "Failed to load like state" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const postId = body?.postId;

    if (!postId || typeof postId !== "string") {
      return NextResponse.json(
        { error: "postId is required" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingLike = await tx.like.findUnique({
        where: {
          userId_postId: {
            userId: user.id,
            postId,
          },
        },
      });

      let liked: boolean;

      if (existingLike) {
        await tx.like.delete({
          where: {
            id: existingLike.id,
          },
        });

        liked = false;
      } else {
        await tx.like.create({
          data: {
            userId: user.id,
            postId,
          },
        });

        liked = true;
      }

      const count = await tx.like.count({
        where: {
          postId,
        },
      });

      return {
        liked,
        count,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/like failed:", error);

    return NextResponse.json(
      { error: "Failed to update like" },
      { status: 500 }
    );
  }
}