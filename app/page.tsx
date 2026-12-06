import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import LikeButton from "./components/LikeButton";
import CommentSection from "./components/CommentSection";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const me = (session?.user as { id?: string } | undefined)?.id;

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  const suggested = await prisma.user.findMany({
    where: me ? { id: { not: me } } : undefined,
    orderBy: { followers: { _count: "desc" } },
    take: 5,
    include: { _count: { select: { followers: true, posts: true } } },
  });

  return (
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 text-white">
        {!session && (
          <section className="mb-10 rounded-3xl border border-white/10 bg-zinc-950/40 p-8 text-center backdrop-blur sm:p-14">
            <h1 className="bg-linear-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-4xl font-extrabold text-transparent sm:text-6xl">
                            Capture. Share. Connect.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-zinc-300 sm:text-lg">
                            Join the community, post your favourite photos, follow friends and join the conversation with likes and comments.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/signup"
                className="rounded-xl bg-blue-600 px-6 py-3 font-medium hover:bg-blue-500"
              >
                Get started
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/20 px-6 py-3 font-medium hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,640px)_1fr]">
          {/* Feed */}
          <section>
            {posts.length === 0 && (
              <p className="text-zinc-400">
                No posts yet. Be the first to share!
              </p>
            )}

            {posts.map((post) => (
              <article
                key={post.id}
                className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/40 backdrop-blur"
              >
                <Link
                  href={`/profile/${post.author.username}`}
                  className="flex items-center gap-3 p-4 font-medium hover:underline"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-tr from-yellow-400 via-pink-500 to-purple-600 text-sm font-bold uppercase">
                    {post.author.username.charAt(0)}
                  </span>
                  {post.author.username}
                </Link>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.imageUrl}
                  alt={post.caption ?? "Post image"}
                  className="max-h-150 w-full object-cover"
                />

                {post.caption && (
                  <p className="px-4 pt-3 text-sm">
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
          </section>

          {/* Sidebar (desktop only) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-5 backdrop-blur">
                <h2 className="mb-4 text-sm font-semibold tracking-wide text-zinc-400">
                  SUGGESTED USERS
                </h2>
                {suggested.length === 0 && (
                  <p className="text-sm text-zinc-400">No other users yet.</p>
                )}
                <ul className="space-y-3">
                  {suggested.map((u) => (
                    <li key={u.id}>
                      <Link
                        href={`/profile/${u.username}`}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-tr from-yellow-400 via-pink-500 to-purple-600 text-sm font-bold uppercase">
                          {u.username.charAt(0)}
                        </span>
                        <span className="flex flex-col text-sm">
                          <span className="font-medium">{u.username}</span>
                          <span className="text-xs text-zinc-400">
                            {u._count.followers}{" "}
                            {u._count.followers === 1 ? "follower" : "followers"} ·{" "}
                            {u._count.posts}{" "}
                            {u._count.posts === 1 ? "post" : "posts"}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-5 text-sm text-zinc-300 backdrop-blur">
                <h2 className="mb-2 text-sm font-semibold tracking-wide text-zinc-400">
                  ABOUT
                </h2>
                <p>
                  Insta Clone is a photo-sharing app where you can post images,
                  follow people and join the conversation. Built by Jyothirmayi
                  with Next.js, Prisma and PostgreSQL.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-zinc-950/40 py-6 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} © 2026 Insta Clone · Made by Jyothirmayi.
      </footer>
    </>
  );
}