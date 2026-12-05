import "@tanstack/react-start/server-only";
import { and, eq } from "drizzle-orm";
import { getDatabase } from "@/database";
import { accountTable } from "@/database/auth";

export async function rawGetGorthAccountByUserId(userId: string) {
  const [account] = await getDatabase()
    .select({ id: accountTable.id, ssoSessionId: accountTable.ssoSessionId })
    .from(accountTable)
    .where(
      and(eq(accountTable.userId, userId), eq(accountTable.providerId, "gorth")),
    )
    .limit(1);
  return account;
}
