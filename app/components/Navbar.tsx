import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function Navbar() {
  const session = await getServerSession(authOptions);
  const name = session?.user?.name;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link
          href="/"
          className="bg-linear-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-xl font-bold text-transparent"
        >
          Insta Clone
        </Link>

        <div className="flex items-center gap-3 text-sm sm:gap-5">
          {name && (
            <Link href="/following" className="text-zinc-300 hover:text-white">
              Following
            </Link>
          )}
          <Link href="/search" className="text-zinc-300 hover:text-white">
            Search
          </Link>
          {name ? (
            <>
              <Link
                href="/new-post"
                className="rounded-lg bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-500"
              >
                + Post
              </Link>
              <Link
                href={`/profile/${name}`}
                className="text-zinc-300 hover:text-white"
              >
                {name}
              </Link>
              <a href="/api/auth/signout" className="text-zinc-500 hover:text-white">
                Log out
              </a>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-500"
              >
                Log in
              </Link>
              <Link href="/signup" className="text-zinc-300 hover:text-white">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}