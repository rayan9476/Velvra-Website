"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, User } from "lucide-react";
import { cn } from "@/lib/v2/utils";

const TABS = [
  {
    name: "My Orders",
    href: "/v2/account/orders",
    icon: Package,
  },
  {
    name: "Profile",
    href: "/v2/account/profile",
    icon: User,
  },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account sections"
      className="v2-account-tabs grid grid-cols-2 sm:flex sm:items-center gap-2 border-b border-[#E2DBD0] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {TABS.map((tab) => {
        const isActive = pathname === tab.href;
        const Icon = tab.icon;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-3 text-[0.8125rem] uppercase tracking-[0.125rem] font-medium border-b-2 transition-colors whitespace-nowrap min-h-[44px] -mb-px focus-visible:outline-2 focus-visible:outline-[#141414]",
              isActive
                ? "border-[#141414] text-[#141414] font-semibold"
                : "border-transparent text-[#55504A] hover:text-[#141414] hover:border-[#C9A84C]"
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
