import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("image") as File | null;
  const caption = (formData.get("caption") as string) || "";

  if (!file || file.size === 0) {
    return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image." }, { status: 400 });
  }
  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Image must be under 4 MB." }, { status: 400 });
  }

  const blob = await put(`posts/${Date.now()}-${file.name}`, file, {
    access: "public",
  });

  await prisma.post.create({
    data: { imageUrl: blob.url, caption, authorId: userId },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}