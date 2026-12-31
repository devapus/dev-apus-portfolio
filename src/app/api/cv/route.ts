import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { CvDocument } from "@/lib/cv";
import { getData } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getData();
  const buffer = await renderToBuffer(
    createElement(CvDocument, { data }) as Parameters<typeof renderToBuffer>[0],
  );
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Praise-Folorunso-CV.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
