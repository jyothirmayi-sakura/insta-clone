import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function BottomNav() {
  const session = await getServerSession(authOptions);
  const name = session?.user?.name;
  if (!name) return null;

  const items = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/search", label: "Search", icon: "🔍" },
    { href: "/new-post", label: "Post", icon: "➕" },
    { href: "/following", label: "Following", icon: "👥" },
    { href: `/profile/${name}`, label: "Profile", icon: "👤" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-black/70 backdrop-blur md:hidden">
      <ul className="flex justify-around py-2">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="flex flex-col items-center gap-0.5 px-3 text-xs text-zinc-300 hover:text-white"
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}