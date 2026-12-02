import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { username, email, password } = await req.json();

  if (!username || !email || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Fill all fields. Password needs 6+ characters." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Username or email already taken." },
      { status: 409 }
    );
  }

  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: { username, email, password: hashed },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}