"use client";

import { LayoutDashboard, Menu, MoreHorizontal, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { OrganizationSidebarSwitcher } from "@/features/organizations/components/organization-sidebar-switcher";
import { ProjectSidebarList } from "@/features/projects/components/project-sidebar-list";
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
    match: /^\/dashboard(?:$|\/)/,
  },
  {
    href: "/organization/settings",
    icon: Users,
    label: "Organization settings",
    match: /^\/organization\/settings(?:$|\/)/,
  },
];

const getInitialsFromName = (name: string) => {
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
    <div className="flex h-full flex-col border-border bg-sidebar">
      {/* Top: Organization */}
      <div className="border-b border-border p-3">
        <OrganizationSidebarSwitcher />
      </div>

      {/* Middle: Navigation */}
      <nav className="flex flex-col gap-3 p-3 lg:gap-3">
        {navigationItems.map((item) => {
          const isActive = item.match.test(pathname);

          return (
            <Link
              className={cn(
                "group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition",
                isActive
                  ? "border-l-2 border-l-primary bg-primary/10 text-primary"
                  : "text-muted-foreground hover:border-l-2 hover:border-l-border hover:bg-accent hover:text-foreground",
              )}
              href={item.href}
              key={item.label}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <ProjectSidebarList pathname={pathname} />
      </nav>

      {/* Bottom: User */}
      <div className="mt-auto border-t border-border p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left transition hover:bg-accent"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                {getInitialsFromName(userName)}
              </div>
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span className="text-sm font-medium text-foreground truncate">
                  {userName}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {userEmail}
                </span>
              </div>
              <MoreHorizontal className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex flex-col gap-1 px-3 py-2">
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs text-muted-foreground">{userEmail}</p>
            </div>
            <DropdownMenuSeparator />
            <div className="px-3 py-2">
              <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Theme
              </p>
              <ThemeToggle />
            </div>
            <DropdownMenuSeparator />
            <div className="px-3 pb-3 pt-2">{signOutAction}</div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export const DashboardNavigation = (props: DashboardNavigationProps) => {
  const pathname = usePathname();

  return (
    <>
      <div className="hidden lg:block lg:w-[16rem] lg:shrink-0 lg:self-start">
        <div className="fixed top-6 h-[calc(100dvh-3rem)] w-[16rem] overflow-hidden rounded-md border border-border">
          <NavigationContent {...props} pathname={pathname} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-card p-3 lg:hidden">
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
            {props.organizationName}
          </span>
          <span className="font-display text-lg font-medium tracking-tight truncate">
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
            <div className="mt-6 flex h-full flex-col overflow-hidden rounded-md border border-border">
              <NavigationContent {...props} pathname={pathname} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};
