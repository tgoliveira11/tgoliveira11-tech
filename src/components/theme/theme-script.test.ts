import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { ThemeScript } from "./theme-script";

function runTheme(defaultTheme: "dark" | "light" | null, pathname: string, stored: string | null) {
  const props = ThemeScript({ defaultPublicTheme: defaultTheme }).props;
  const attributes = new Map<string, string>();
  const documentElement = { style: {}, setAttribute: (key: string, value: string) => attributes.set(key, value) };
  runInNewContext(props.dangerouslySetInnerHTML.__html, {
    document: { currentScript: { dataset: {
      defaultTheme: props["data-default-theme"],
      storageKey: props["data-storage-key"],
    } }, documentElement },
    location: { pathname },
    localStorage: { getItem: () => stored },
  });
  return attributes.get("data-theme");
}

describe("early theme bootstrap", () => {
  it("uses a fixed script and reads the default theme as data", () => {
    const light = ThemeScript({ defaultPublicTheme: "light" }).props;
    const dark = ThemeScript({ defaultPublicTheme: "dark" }).props;
    expect(light.dangerouslySetInnerHTML.__html).toBe(dark.dangerouslySetInnerHTML.__html);
    expect(light["data-default-theme"]).toBe("light");
    expect(dark["data-default-theme"]).toBe("dark");
  });

  it("prefers a visitor choice over the public default and isolates the admin fallback", () => {
    expect(runTheme("dark", "/", "light")).toBe("light");
    expect(runTheme("dark", "/", null)).toBe("dark");
    expect(runTheme("dark", "/admin", null)).toBe("light");
    expect(runTheme("dark", "/admin", "light")).toBe("light");
    expect(runTheme(null, "/", "dark")).toBe("dark");
  });
});
