"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/controllers/useAccount";
import { Icon, type IconName } from "./ui/Icon";

const menu: { label: string; icon: IconName; href: string; match: string[] }[] = [
  { label: "Dashboard", icon: "dashboard", href: "/dashboard", match: ["/dashboard", "/workouts"] },
  { label: "Chart", icon: "chart", href: "/chart", match: ["/chart"] },
  { label: "Settings", icon: "settings", href: "/settings", match: ["/settings"] },
];

const item = "flex h-11 items-center gap-3 rounded-lg px-4";

export function Sidebar({ name }: { name: ReactNode }) {
  const pathname = usePathname();
  return (
    <aside className="flex shrink-0 flex-col bg-accent p-4 text-canvas md:sticky md:top-0 md:h-screen md:w-60 md:pt-10 md:pb-10">
      <div className="mb-8 flex items-center gap-2.5 pl-[3px]">
        <span className="grid size-[35px] place-items-center rounded-[9px] bg-canvas text-accent">
          <Icon name="brand" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[19px] leading-[23px] font-bold uppercase">{name}</p>
          <p className="text-[10px] leading-3 font-semibold">MALYONA GYM TRACKER</p>
        </div>
      </div>
      <nav className="flex flex-col gap-1">
        {menu.map(({ label, icon, href, match }) => {
          const active = match.some((path) => pathname.startsWith(path));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`${item} ${active ? "bg-canvas font-semibold text-accent" : ""}`}>
              <Icon name={icon} />
              {label}
            </Link>
          );
        })}
      </nav>
      <button type="button" onClick={signOut} className={`${item} mt-4 border-[1.5px] border-canvas font-semibold md:mt-auto`}>
        <Icon name="logout" />
        Log out
      </button>
    </aside>
  );
}
