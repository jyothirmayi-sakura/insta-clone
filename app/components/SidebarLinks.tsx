"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SidebarLinks({ name }: { name: string }) {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/search", label: "Search", icon: "🔍" },
    { href: "/explore", label: "Explore", icon: "🧭" },
    { href: "/following", label: "Following", icon: "👥" },
    { href: "/new-post", label: "Create", icon: "➕" },
    { href: `/profile/${name}`, label: "Profile", icon: "👤" },
  ];

  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <li key={item.label}>
            <Link
              href={item.href}
              className={`flex items-center gap-4 rounded-xl px-3 py-3 text-base transition hover:bg-white/10 ${
                active ? "bg-white/10 font-semibold text-white" : "text-zinc-300"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}