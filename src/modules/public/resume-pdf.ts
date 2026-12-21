import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import { career, certifications, competencies, education, executiveSummary, languages, resumeHeadline } from "./career";
import { formatYearMonth, PROFESSIONAL_EXPERIENCE, PROFESSIONAL_PROFILE } from "./professional-profile";

export async function buildResumePdf() {
  const doc = await PDFDocument.create();
  const { name, profiles } = PROFESSIONAL_PROFILE;
  doc.setTitle(name + " | Executive résumé");
  doc.setAuthor(name);
  doc.setLanguage("en");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(.08, .16, .26);
  const blue = rgb(.08, .31, .62);
  const muted = rgb(.25, .34, .45);
  const [width, height] = PageSizes.A4;
  const left = 44;
  const right = width - left;
  const roles = PROFESSIONAL_EXPERIENCE;

  for (const [index, entries] of [roles.slice(0, 4), roles.slice(4)].entries()) {
    const page = doc.addPage(PageSizes.A4);
    let y = height - 54;
    function line(text: string, size = 11, font = regular, color = navy, inset = 0) {
      let row = "";
      for (const word of text.split(" ")) {
        const next = row ? row + " " + word : word;
        if (font.widthOfTextAtSize(next, size) > right - left - inset) {
          page.drawText(row, { x: left + inset, y, font, size, color });
          y -= size * 1.38;
          row = word;
        } else row = next;
      }
      page.drawText(row, { x: left + inset, y, font, size, color });
      y -= size * 1.38;
    }
    function heading(title: string) {
      y -= 12;
      line(title.toUpperCase(), 10, bold, blue);
      page.drawLine({ start: { x: left, y: y + 7 }, end: { x: right, y: y + 7 }, thickness: .6, color: rgb(.74, .81, .9) });
      y -= 8;
    }
    line(name, index ? 16 : 22, bold);
    if (!index) {
      line(resumeHeadline, 12, bold, blue);
      y -= 3;
      line(profiles.linkedIn + "   |   " + profiles.github, 9.5, regular, muted);
      heading("Executive summary");
      line(executiveSummary);
      heading("Core competencies");
      line(competencies.slice(0, 3).join("   ·   "), 10.5);
      line(competencies.slice(3).join("   ·   "), 10.5);
    }
    heading(index ? "Earlier experience" : "Professional experience");
    for (const role of entries) {
      const period = formatYearMonth(role.start) + " – " + (role.end ? formatYearMonth(role.end) : "Present");
      line(role.title, 11.5, bold);
      line(role.organization + "   |   " + period, 10, bold, muted);
      y -= 2;
      for (const point of career[role.id].achievements) {
        page.drawText("•", { x: left, y, size: 11, font: bold, color: blue });
        line(point, 11, regular, navy, 12);
        y -= 3;
      }
      y -= 12;
    }
    if (index) {
      for (const [label, lines] of Object.entries({ Education: education, Certifications: certifications, Languages: languages })) {
        heading(label);
        for (const text of lines) line(text, 11.5);
        y -= 10;
      }
    }
    if (y < 42) throw new Error("Résumé content exceeds the printable area. Review pagination.");
    page.drawText(profiles.website + "/resume", { x: left, y: 30, font: regular, size: 9, color: muted });
    page.drawText(`${index + 1} / 2`, { x: right - 20, y: 30, font: bold, size: 9, color: blue });
  }
  return doc.save();
}
