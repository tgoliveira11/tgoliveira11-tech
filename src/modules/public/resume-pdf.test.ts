import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { buildResumePdf } from "./resume-pdf";
import { PROFESSIONAL_PROFILE } from "./professional-profile";

it("generates two pages from the public profile with public author metadata", async () => {
  const pdf = await PDFDocument.load(await buildResumePdf());
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.getAuthor()).toBe(PROFESSIONAL_PROFILE.name);
});
