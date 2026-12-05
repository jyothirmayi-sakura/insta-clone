import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FollowingFeedPage() {
  const session = await getServerSession(authOptions);

  const email = session?.user?.email;
  const name = session?.user?.name;

  const currentUser = email
    ? await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      })
    : name
      ? await prisma.user.findUnique({
          where: { username: name },
          select: { id: true },
        })
      : null;

  if (!currentUser) {
    redirect("/login");
  }

  const posts = await prisma.post.findMany({
    where: {
      author: {
        followers: {
          some: { followerId: currentUser.id },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: {
        select: { username: true, profileImage: true },
      },
    },
  });

  return (
    <main className="mx-auto max-w-xl p-4">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Following</h1>
        <Link href="/" className="text-sm text-zinc-400 hover:text-white">
          Back to feed
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="text-zinc-500">
          No posts yet. Follow some people to see their posts here.
        </p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-xl border border-zinc-800"
            >
              <Link
                href={`/profile/${encodeURIComponent(post.author.username)}`}
                className="flex items-center gap-3 p-3 hover:bg-zinc-900"
              >
                {post.author.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.author.profileImage}
                    alt={post.author.username}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-700 text-xs font-semibold uppercase">
                    {post.author.username.charAt(0)}
                  </div>
                )}
                <span className="text-sm font-medium">
                  {post.author.username}
                </span>
              </Link>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.imageUrl}
                alt={post.caption ?? "Post image"}
                className="w-full object-cover"
              />

              {post.caption && (
                <p className="p-3 text-sm">
                  <span className="mr-2 font-medium">
                    {post.author.username}
                  </span>
                  {post.caption}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}