"use client";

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
  anonymous = false,
  uiConfig,
  defaultPublicTheme = null,
}: {
  children: React.ReactNode;
  anonymous?: boolean;
  uiConfig: SecureAuthUIPublicConfig;
  defaultPublicTheme?: PublicThemeDefault | null;
}) {
  const refetchInterval = uiConfig.sessionPolicy.revocationPollIntervalSeconds;

  return (
    <SessionProvider session={anonymous ? null : undefined}
      refetchInterval={refetchInterval > 0 ? refetchInterval : undefined}>
      <ThemeProvider defaultPublicTheme={defaultPublicTheme}>
        <SecureAuthUIProvider config={uiConfig}>
          <OutpostUIProvider paths={outpostAdminPaths}>{children}</OutpostUIProvider>
        </SecureAuthUIProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
