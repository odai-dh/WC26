"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BracketSwitcher } from "@/components/layout/BracketSwitcher";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/groups", label: "Groups" },
  { href: "/bracket", label: "Bracket" },
  { href: "/champion", label: "Champion" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  // Publish the real header height so sticky sub-bars (e.g. the mobile round
  // stepper) can sit flush beneath it instead of slipping under a hardcoded offset.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const set = () =>
      document.documentElement.style.setProperty(
        "--app-header-h",
        `${el.offsetHeight}px`,
      );
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

  const renderNav = () =>
    NAV.map((item) => {
      const active = pathname?.startsWith(item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-10 items-center justify-center border-b-4 text-[15px] font-semibold sm:h-14 sm:px-1",
            active
              ? "border-marker"
              : "border-transparent text-paper/80 hover:border-paper/50 hover:text-paper",
          )}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <div className="min-h-screen">
      <header ref={headerRef} className="sticky top-0 z-30 bg-pitch-deep">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <div className="flex h-14 items-center justify-between gap-6">
            <Link href="/" className="headline whitespace-nowrap text-[26px]">
              <span className="text-marker">WC26</span> Final Call
            </Link>
            <div className="flex min-w-0 items-center gap-6">
              <nav className="hidden gap-6 sm:flex">{renderNav()}</nav>
              <BracketSwitcher />
            </div>
          </div>
          <nav className="grid grid-cols-3 sm:hidden">{renderNav()}</nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-7 md:px-8 md:py-9">
        {children}
      </main>
    </div>
  );
}
