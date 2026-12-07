import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Logo from "./Logo";

export default async function Navbar() {
  const session = await getServerSession(authOptions);
  const name = session?.user?.name;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" aria-label="Home">
          <Logo />
        </Link>

        <div className="flex items-center gap-3 text-sm sm:gap-6">
          {name ? (
            <>
              <span className="hidden text-zinc-400 sm:block">
                Hi, {name}
              </span>
              <a
                href="/api/auth/signout"
                className="text-zinc-500 hover:text-white md:hidden"
              >
                Log out
              </a>
            </>
          ) : (
            <>
              <Link href="/search" className="text-zinc-300 hover:text-white">
                Search
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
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