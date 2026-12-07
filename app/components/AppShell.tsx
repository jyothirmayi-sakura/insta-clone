import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Navbar from "./Navbar";
import BottomNav from "./BottomNav";
import SidebarLinks from "./SidebarLinks";

export default async function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const name = session?.user?.name;

  return (
    <>
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {name && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 flex-col justify-between border-r border-white/10 p-4 md:flex">
            <SidebarLinks name={name} />
            <a
              href="/api/auth/signout"
              className="rounded-xl px-3 py-2 text-sm text-zinc-500 hover:bg-white/5 hover:text-white"
            >
              Log out
            </a>
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
      <BottomNav />
    </>
  );
}