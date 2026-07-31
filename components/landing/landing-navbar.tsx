"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import Image from "next/image";

const navigation = [
  { label: "Product", href: "#product" },
  { label: "Workflow", href: "#workflow" },
  { label: "Features", href: "#features" },
  { label: "Trust", href: "#trust" },
  { label: "FAQ", href: "#faq" },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Image
            src="/brand/logo.png"
            alt="InsightForge"
            width={100}
            height={70}
            priority
            className="size-14 w-auto"
          />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost">
            <Link href="/dashboard" className="flex gap-1">
              Open dashboard
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>

          <Button className="shadow-sm">
            <Link href="/datasets/new" className="flex gap-1">
              <Upload className="size-4" aria-hidden="true" />
              Upload feedback
            </Link>
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </Button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border/70 bg-background md:hidden"
        >
          <div className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-5 sm:px-6">
            <div className="grid gap-1">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="grid gap-2 border-t pt-4 sm:grid-cols-2">
              <Button variant="outline">
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className="flex gap-1 items-center"
                >
                  Open dashboard
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button>
                <Link
                  href="/datasets/new"
                  onClick={closeMenu}
                  className="flex gap-1 items-center"
                >
                  <Upload className="size-4" aria-hidden="true" />
                  Upload feedback
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
