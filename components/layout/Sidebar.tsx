"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/history", label: "Historial", icon: "📋" },
  { href: "/summary", label: "Resumen", icon: "📈" },
  { href: "/categories", label: "Categorías", icon: "⚙️" },
  { href: "/investments", label: "Inversiones", icon: "💼" },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "w-60 border-r border-border flex flex-col p-4 shrink-0",
        className
      )}
    >
      <div className="mb-8 px-2">
        <h1 className="text-lg font-bold text-primary">Finance Tracker</h1>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
