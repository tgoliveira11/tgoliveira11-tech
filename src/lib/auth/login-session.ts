import { getServerSession, type Session } from "next-auth";
import { getAuthOptions } from "./auth-options";
import { resolveAuthCookiePrefix } from "./auth-cookie-prefix";

// A rendering hint only. Authentication and MFA are enforced by Secure Auth.
export async function loginSession(cookie: string | null): Promise<Session | null | undefined> {
  const name = resolveAuthCookiePrefix() + ".next-auth.session-token";
  const hasSession = cookie?.split(";").some(pair => {
    const key = pair.trim().split("=")[0].replace(/^__Secure-/, "").replace(/\.\d+$/, "");
    return key === name;
  });
  if (!hasSession) return null;
  const session = await getServerSession(await getAuthOptions());
  if (!session) return null;
  if (!("twoFactorPending" in session) || session.twoFactorPending !== true) return undefined;
  // Only send the display identity and pending flag to the login document.
  const pending = {
    expires: session.expires,
    user: { email: session.user?.email },
    twoFactorPending: true,
  };
  return pending;
}
