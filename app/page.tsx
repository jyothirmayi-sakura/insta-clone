import { prisma } from "@/lib/prisma";
import LikeButton from "./components/LikeButton";
import CommentSection from "./components/CommentSection";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-transparent p-4 text-white">
      {posts.length === 0 && (
        <p className="text-zinc-400">
          No posts yet. Be the first to share!
        </p>
      )}

      {posts.map((post) => (
        <article
          key={post.id}
          className="mb-6 rounded-lg border border-zinc-800 bg-black/40"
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