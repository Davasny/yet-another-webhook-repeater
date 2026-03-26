"use client";

import { LayoutDashboard, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { OrganizationSidebarSwitcher } from "@/features/organizations/components/OrganizationSidebarSwitcher";
import { cn } from "@/lib/utils";

type DashboardNavigationProps = {
  organizationName: string;
  signOutAction: ReactNode;
  userEmail: string;
  userName: string;
};

const navigationItems = [
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    match: /^\/dashboard(?:$|\/projects)/,
  },
];

const initialsFromName = (name: string) => {
  const parts = name.trim().split(/\s+/).slice(0, 2);

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
};

const NavigationContent = ({
  pathname,
  signOutAction,
  userEmail,
  userName,
}: DashboardNavigationProps & { pathname: string }) => {
  return (
    <div className="flex h-full flex-col gap-6 rounded-[1.5rem] border border-border/70 bg-sidebar/95 p-4 shadow-sm backdrop-blur-md lg:p-5">
      <div className="flex flex-col gap-3 rounded-[1.25rem] border border-border/70 bg-background/40 p-4">
        <span className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/80">
          Control panel
        </span>
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {initialsFromName(userName)}
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">
              {userName}
            </span>
            <span className="text-xs text-muted-foreground">{userEmail}</span>
          </div>
        </div>
        <OrganizationSidebarSwitcher />
      </div>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const isActive = item.match.test(pathname);

          return (
            <Link
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-background/50 hover:text-foreground",
              )}
              href={item.href}
              key={item.label}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3 rounded-[1.25rem] border border-border/70 bg-background/40 p-4">
        <div className="flex items-center justify-end gap-3">
          <ThemeToggle />
        </div>
        {signOutAction}
      </div>
    </div>
  );
};

export const DashboardNavigation = (props: DashboardNavigationProps) => {
  const pathname = usePathname();

  return (
    <>
      <div className="hidden lg:block lg:w-[18rem] lg:shrink-0">
        <div className="sticky top-6 h-[calc(100vh-3rem)]">
          <NavigationContent {...props} pathname={pathname} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-border/70 bg-card/92 p-3 shadow-sm backdrop-blur-md lg:hidden">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-primary/80">
            {props.organizationName}
          </span>
          <span className="font-display text-xl font-medium tracking-tight">
            Console
          </span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" type="button" variant="outline">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>Navigation</SheetTitle>
              <SheetDescription>
                Move through the workspace, switch theme, and manage your
                session.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex h-full flex-col">
              <NavigationContent {...props} pathname={pathname} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};
