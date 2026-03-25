import { redirect } from "next/navigation";

import { getSession } from "@/features/auth/lib/get-session";

export const getRequiredSession = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
};
