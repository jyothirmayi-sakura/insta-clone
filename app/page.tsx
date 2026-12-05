import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import LikeButton from "./components/LikeButton";
import CommentSection from "./components/CommentSection";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getServerSession(authOptions);

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-black p-4 text-white">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Insta Clone</h1>

        {session ? (
          <div className="flex items-center gap-3 text-sm">
            <Link
              href={`/profile/${session.user?.name}`}
              className="hover:underline"
            >
              {session.user?.name}
            </Link>

            <Link
              href="/following"
              className="text-zinc-400 hover:text-white"
            >
              Following
            </Link>

            <Link
              href="/search"
              className="text-zinc-400 hover:text-white"
            >
              Search
            </Link>

            <a
              href="/new-post"
              className="rounded bg-blue-600 px-3 py-1"
            >
              + New post
            </a>

            <a href="/api/auth/signout" className="text-zinc-400">
              Log out
            </a>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/search"
              className="text-zinc-400 hover:text-white"
            >
              Search
            </Link>

            <a href="/login" className="rounded bg-blue-600 px-3 py-1">
              Log in
            </a>

            <a href="/signup" className="text-zinc-400">
              Sign up
            </a>
          </div>
        )}
      </header>

      {posts.length === 0 && (
        <p className="text-zinc-400">
          No posts yet. Be the first to share!
        </p>
      )}

      {posts.map((post) => (
        <article
          key={post.id}
          className="mb-6 rounded-lg border border-zinc-800"
        >
          <Link
            href={`/profile/${post.author.username}`}
            className="block p-3 font-medium hover:underline"
          >
            {post.author.username}
          </Link>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.caption ?? "Post image"}
            className="w-full object-cover"
          />

          {post.caption && (
            <p className="px-3 pt-3 text-sm">
              <span className="mr-2 font-medium">
                {post.author.username}
              </span>
              {post.caption}
            </p>
          )}

          <LikeButton postId={post.id} />
          <CommentSection postId={post.id} />
        </article>
      ))}
    </div>
  );
}