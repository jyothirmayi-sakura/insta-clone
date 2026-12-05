
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    // Get the authenticated user
    const session = await getServerSession(authOptions);

    const userId = (
      session?.user as { id?: string } | undefined
    )?.id;

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to like posts." },
        { status: 401 }
      );
    }

    const { postId } = await params;

    // Check whether the post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Post not found." },
        { status: 404 }
      );
    }

    // Check whether the user already liked this post
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    let liked: boolean;

    if (existingLike) {
      // Unlike
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });

      liked = false;
    } else {
      // Like
      await prisma.like.create({
        data: {
          userId,
          postId,
        },
      });

      liked = true;
    }

    // Get updated like count
    const likeCount = await prisma.like.count({
      where: { postId },
    });

    return NextResponse.json({
      liked,
      likeCount,
    });

  } catch (error) {
    console.error("Like API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating your like." },
      { status: 500 }
    );
  }
}
