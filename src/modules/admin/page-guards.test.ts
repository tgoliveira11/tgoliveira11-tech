import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("checks admin authorization in every page before any other await", () => {
  const root = "src/app/admin";
  const pages = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith("page.tsx"));
  expect(pages.length).toBeGreaterThan(20);
  for (const page of pages) {
    const body = readFileSync(join(root, page), "utf8").split("export default")[1];
    expect(body?.match(/await\s+([\w.]+)/)?.[1], page).toBe("requireAdminSession");
  }
});
