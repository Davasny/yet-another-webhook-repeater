import { eq } from "drizzle-orm";

import { userTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

export const getUserByEmail = async (email: string) => {
  return db.query.user.findFirst({
    where: eq(userTable.email, email),
  });
};
