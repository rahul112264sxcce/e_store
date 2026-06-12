import type { Session } from "next-auth";
import { getSession } from "next-auth/react";

export async function waitForSessionWithRole(
  maxAttempts = 15,
  delayMs = 100
): Promise<Session | null> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const session = await getSession();
    if (session?.user?.role) {
      return session;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  return getSession();
}
