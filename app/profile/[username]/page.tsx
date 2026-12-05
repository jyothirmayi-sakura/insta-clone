import { prisma } from "@/lib/prisma";
import Link from "next/link";
import FollowButton from "@/app/components/FollowButton";

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export default async function ProfilePage({
  params,
}: ProfilePageProps) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: {
      username,
    },
    include: {
      posts: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!user) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-md bg-black p-6 text-white">
        <h1 className="text-2xl font-semibold">
          User not found
        </h1>

        <Link
          href="/"
          className="mt-4 inline-block text-blue-400"
        >
          ← Back to feed
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-black p-4 text-white">
      <Link
        href="/"
        className="mb-6 inline-block text-zinc-400 hover:text-white"
      >
        ← Back
      </Link>

      <div className="mb-8">
        <div className="mb-4 flex items-center gap-4">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt={`${user.username}'s profile`}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-800 text-3xl">
              👤
            </div>
          )}

          <div>
            <h1 className="text-2xl font-semibold">
              {user.username}
            </h1>

            <p className="text-sm text-zinc-400">
  {user.posts.length}{" "}
  {user.posts.length === 1 ? "post" : "posts"}
</p>

<FollowButton username={user.username} />


            {user.bio && (
  <p className="mt-2 text-sm text-zinc-300">
    {user.bio}
  </p>
)}
          </div>
        </div>

        <p className="text-sm text-zinc-400">
          {user.posts.length}{" "}
          {user.posts.length === 1 ? "post" : "posts"}
        </p>

        <Link
          href="/profile/edit"
          className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium"
        >
          Edit Profile
        </Link>
      </div>

      {user.posts.length === 0 ? (
        <p className="text-zinc-400">
          No posts yet.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {user.posts.map((post) => (
            <img
              key={post.id}
              src={post.imageUrl}
              alt={post.caption || "Post"}
              className="aspect-square w-full object-cover"
            />
          ))}
        </div>
      )}
    </div>
  );
}