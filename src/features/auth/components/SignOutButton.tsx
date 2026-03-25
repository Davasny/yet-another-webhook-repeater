"use client";

import { useRouter } from "next/navigation";

import { authClient } from "@/features/auth/lib/auth-client";

export const SignOutButton = () => {
  const router = useRouter();

  const handleClick = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button
      className="button button-secondary"
      onClick={handleClick}
      type="button"
    >
      Sign out
    </button>
  );
};
