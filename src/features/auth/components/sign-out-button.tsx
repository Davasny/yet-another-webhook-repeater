"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/features/auth/lib/auth-client";

export const SignOutButton = () => {
  const router = useRouter();

  const handleClick = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <Button
      className="w-full justify-center"
      onClick={handleClick}
      type="button"
      variant="secondary"
    >
      <LogOut />
      Sign out
    </Button>
  );
};
