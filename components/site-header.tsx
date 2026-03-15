import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "诊断" },
  { href: "/compare", label: "Compare" },
  { href: "/benchmark", label: "Benchmark" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/"
            className="font-heading text-lg font-semibold tracking-tight text-slate-950"
          >
            AAO Diagnostic Tool
          </Link>
          <p className="hidden text-sm text-slate-500 md:block">
            Agent Acquisition Optimization for MCP tools
          </p>
        </div>
        <nav className="flex items-center gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
