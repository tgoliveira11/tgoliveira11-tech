import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SessionProvider } from "next-auth/react";
import { load } from "cheerio";
import Login from "@/app/login/page";
import Challenge from "@/app/login/2fa/page";
import { loginSession } from "./login-session";
import { resolveAuthCookiePrefix } from "./auth-cookie-prefix";

const { readSession, readEmail, params } = vi.hoisted(() => ({
  readSession: vi.fn(), readEmail: vi.fn(), params: new URLSearchParams(),
}));
vi.mock("next-auth", () => ({ getServerSession: readSession }));
vi.mock("./auth-options", () => ({ getAuthOptions: async () => ({}) }));
vi.mock("@/lib/auth/secure-auth", () => ({ secureAuth: { getServices: vi.fn() } }));
vi.mock("@tgoliveira/secure-auth/next", () => ({ getLoginTwoFactorInitialUsernameEmail: readEmail }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}), useSearchParams: () => params, usePathname: () => "/login",
}));

const cookie = "__Secure-" + resolveAuthCookiePrefix() + ".next-auth.session-token.0=fixture";
const email = "reader@example.invalid";

it("does not initialize auth for visitors or pass completed sessions to the client", async () => {
  expect(await loginSession(null)).toBeNull();
  expect(await loginSession("other=fixture")).toBeNull();
  expect(readSession).not.toHaveBeenCalled();
  readSession.mockResolvedValueOnce(null).mockResolvedValueOnce({ user: { email } });
  expect(await loginSession(cookie)).toBeNull();
  expect(await loginSession(cookie)).toBeUndefined();
});

it.each([{ step: undefined }, { step: "password" }, { step: ["password", "other"] }])("renders the initial login step for %j", async ({ step }) => {
  const page = await Login({ searchParams: Promise.resolve({ step }) });
  const html = load(renderToStaticMarkup(<SessionProvider session={null}>{page}</SessionProvider>));
  expect(html("input[autocomplete=username]").length).toBeGreaterThan(0);
  expect(html("input[type=password][required]")).toHaveLength(step === "password" ? 1 : 0);
  expect(html("button").filter((_, button) => /passkey/i.test(html(button).text()))).toHaveLength(1);
  expect(html("input[autocomplete=username][readonly]")).toHaveLength(step === "password" ? 1 : 0);
});

it.each(["oauth", "credentials"])("renders a pending %s challenge in the first document", async mode => {
  params.set("mode", mode);
  readEmail.mockResolvedValue(email);
  readSession.mockResolvedValue({ expires: "2030-01-01", user: { email }, twoFactorPending: true, privateField: "omit" });
  const session = await loginSession(mode === "oauth" ? cookie : null);
  expect(session ?? {}).not.toHaveProperty("privateField");
  const page = await Challenge({ searchParams: Promise.resolve({ mode }) });
  const html = load(renderToStaticMarkup(<SessionProvider session={session}>{page}</SessionProvider>));
  expect(html("input[autocomplete=username]").attr("value")).toBe(email);
  expect(html("input[autocomplete=one-time-code]")).toHaveLength(1);
  expect(html("input[autocomplete=one-time-code]").attr("maxlength")).toBe("6");
  params.delete("mode");
});
