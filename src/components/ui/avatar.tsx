"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/utils";

export const Avatar = ({
  className,
  ...props
}: AvatarPrimitive.AvatarProps) => {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative flex size-10 shrink-0 overflow-hidden rounded-full border border-border/70 bg-secondary",
        className,
      )}
      {...props}
    />
  );
};

export const AvatarImage = ({
  className,
  ...props
}: AvatarPrimitive.AvatarImageProps) => {
  return (
    <AvatarPrimitive.Image
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
};

export const AvatarFallback = ({
  className,
  ...props
}: AvatarPrimitive.AvatarFallbackProps) => {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex size-full items-center justify-center bg-secondary text-sm font-semibold text-secondary-foreground",
        className,
      )}
      {...props}
    />
  );
};
