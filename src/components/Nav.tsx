"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Map" },
  { href: "/rankings", label: "Rankings" },
  { href: "/wrapped", label: "Wrapped" },
  { href: "/friends", label: "Friends" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="bg-nav-bg border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          PlacePrint
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground hover:bg-black/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button className="bg-foreground text-background px-4 py-1.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
          + Add Place
        </button>
      </div>
    </header>
  );
}
