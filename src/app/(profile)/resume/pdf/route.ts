import { buildResumePdf } from "@/modules/public/resume-pdf";

export const dynamic = "force-static";

export async function GET() {
  const bytes = await buildResumePdf();
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Thiago-Goulart-de-Oliveira-Resume.pdf"',
      "X-Robots-Tag": "noindex",
    },
  });
}
