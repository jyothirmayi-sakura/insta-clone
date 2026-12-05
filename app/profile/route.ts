import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  try {
    // Check whether the user is logged in
    const session = await getServerSession(authOptions);

    const userId = (
      session?.user as { id?: string } | undefined
    )?.id;

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    // Read the uploaded image
    const formData = await req.formData();
    const file = formData.get("profileImage") as File | null;

    // Check that a file was selected
    if (!file || file.size === 0) {
      return NextResponse.json(
        { error: "Choose a profile picture." },
        { status: 400 }
      );
    }

    // Only allow images
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image." },
        { status: 400 }
      );
    }

    // Maximum 4 MB
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be under 4 MB." },
        { status: 400 }
      );
    }

    // Upload to Vercel Blob
    const blob = await put(
      `profiles/${Date.now()}-${file.name}`,
      file,
      {
        access: "public",
      }
    );

    // Save the image URL in the user's database record
    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        profileImage: blob.url,
      },
      select: {
        username: true,
        profileImage: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("PROFILE UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        error: "Profile upload failed.",
        details:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}