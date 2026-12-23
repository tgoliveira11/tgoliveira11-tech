"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import {
  SecureAuthUIProvider,
  type SecureAuthUIPublicConfig,
} from "@tgoliveira/secure-auth/react";
import { OutpostUIProvider } from "@tgoliveira/outpost/react";
import { ThemeProvider } from "@/components/theme/theme-provider";
import type { PublicThemeDefault } from "@/lib/env";
import { outpostAdminPaths } from "@/modules/admin/outpost-admin-paths";

export function Providers({
  children,
  initialSession,
  uiConfig,
  defaultPublicTheme = null,
}: {
  children: React.ReactNode;
  initialSession?: Session | null;
  uiConfig: SecureAuthUIPublicConfig;
  defaultPublicTheme?: PublicThemeDefault | null;
}) {
  const refetchInterval = uiConfig.sessionPolicy.revocationPollIntervalSeconds;

  return (
    <SessionProvider session={initialSession}
      refetchInterval={refetchInterval > 0 ? refetchInterval : undefined}>
      <ThemeProvider defaultPublicTheme={defaultPublicTheme}>
        <SecureAuthUIProvider config={uiConfig}>
          <OutpostUIProvider paths={outpostAdminPaths}>{children}</OutpostUIProvider>
        </SecureAuthUIProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
