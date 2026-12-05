import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  const userId = (
    session?.user as { id?: string } | undefined
  )?.id;

  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      username: true,
      profileImage: true,
      bio: true,
    },
  });
}

// GET current user's profile
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    return NextResponse.json(
      {
        error: "Failed to load profile.",
        details:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}

// Update current user's profile
export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const formData = await req.formData();

    const file = formData.get("profileImage") as File | null;
    const bioValue = formData.get("bio");

    const bio =
      typeof bioValue === "string"
        ? bioValue.trim()
        : undefined;

    const updateData: {
      bio?: string;
      profileImage?: string;
    } = {};

    // Update bio when provided
    if (bio !== undefined) {
      updateData.bio = bio;
    }

    // Update profile picture when a new file is provided
    if (file && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "File must be an image." },
          { status: 400 }
        );
      }

      if (file.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image must be under 4 MB." },
          { status: 400 }
        );
      }

      const blob = await put(
        `profiles/${Date.now()}-${file.name}`,
        file,
        {
          access: "public",
        }
      );

      updateData.profileImage = blob.url;
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: updateData,
      select: {
        username: true,
        profileImage: true,
        bio: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);

    return NextResponse.json(
      {
        error: "Profile update failed.",
        details:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}