import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

async function Grid() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 60,
    include: {
      author: true,
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (posts.length === 0) {
    return <p className="text-zinc-400">Nothing to explore yet.</p>;
  }

  return (
    <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
      {posts.map((post) => (
        <Link
          key={post.id}
          href={`/profile/${post.author.username}`}
          className="group relative mb-3 block break-inside-avoid overflow-hidden rounded-2xl border border-white/10 sm:mb-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.caption ?? "post"}
            className="w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 hidden flex-col items-center justify-center gap-1 bg-black/60 text-sm font-semibold group-hover:flex">
            <span>
              ♥ {post._count.likes} · 💬 {post._count.comments}
            </span>
            <span className="text-xs font-normal text-zinc-300">
              @{post.author.username}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <main className="w-full flex-1 px-4 py-8 text-white">
      <h1 className="mb-6 text-2xl font-semibold">Explore</h1>
      <Suspense fallback={<p className="text-zinc-400">Loading...</p>}>
        <Grid />
      </Suspense>
    </main>
  );
}