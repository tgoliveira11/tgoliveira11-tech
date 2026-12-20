import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/blog",
}));

vi.mock("@/components/theme/theme-provider", () => ({
  useTheme: () => ({
    theme: "dark",
    toggleTheme: vi.fn(),
    ready: true,
    setTheme: vi.fn(),
  }),
}));

import { ThemeToggle } from "@/components/theme/theme-toggle";

describe("ThemeToggle", () => {
  it("offers the other theme with an accessible name", () => {
    expect(renderToStaticMarkup(<ThemeToggle compact />)).toContain("Switch to light mode");
  });
});
