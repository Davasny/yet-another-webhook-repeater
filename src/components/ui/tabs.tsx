"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export const TabsList = ({
  className,
  ...props
}: TabsPrimitive.TabsListProps) => {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex h-auto items-center gap-2 rounded-full border border-border/70 bg-secondary/60 p-1 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
};

export const TabsTrigger = ({
  className,
  ...props
}: TabsPrimitive.TabsTriggerProps) => {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-all outline-none data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
        className,
      )}
      {...props}
    />
  );
};

export const TabsContent = ({
  className,
  ...props
}: TabsPrimitive.TabsContentProps) => {
  return (
    <TabsPrimitive.Content
      className={cn("outline-none", className)}
      {...props}
    />
  );
};
