"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { PublicThemeDefault } from "@/lib/env";
import {
  applyTheme,
  getStoredTheme,
  persistTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/lib/theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isPublicPath(pathname: string): boolean {
  return !pathname.startsWith("/admin");
}

export function ThemeProvider({
  children,
  defaultPublicTheme = null,
}: {
  children: React.ReactNode;
  defaultPublicTheme?: PublicThemeDefault | null;
}) {
  const pathname = usePathname();
  const isPublicRoute = isPublicPath(pathname);
  const fallback = isPublicRoute ? defaultPublicTheme : null;
  const [theme, setThemeState] = useState<Theme>("light");
  const [ready, setReady] = useState(false);


  useEffect(() => {
    const initialTheme = getStoredTheme() ?? fallback ?? "light";
    applyTheme(initialTheme);
    queueMicrotask(() => {
      setThemeState(initialTheme);
      setReady(true);
    });

    function onStorage(event: StorageEvent) {
      if (event.key !== THEME_STORAGE_KEY || !event.newValue) {
        return;
      }
      if (event.newValue === "light" || event.newValue === "dark") {
        setThemeState(event.newValue);
        applyTheme(event.newValue);
      }
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [fallback]);

  const value = useMemo<ThemeContextValue>(() => {
    function choose(next: Theme) {
      applyTheme(next);
      persistTheme(next);
      setThemeState(next);
    }
    return {
      theme,
      ready,
      setTheme: choose,
      toggleTheme: () => choose(theme === "light" ? "dark" : "light"),
    };
  }, [theme, ready]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
