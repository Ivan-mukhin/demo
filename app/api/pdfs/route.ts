// app/api/pdfs/route.ts
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sql = neon(process.env.POSTGRES_URL ?? process.env.DATABASE_URL!);

// POST /api/pdfs
export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "file required" }, { status: 400 });
  if (!file.type?.includes("pdf")) {
    return NextResponse.json({ error: "only application/pdf allowed" }, { status: 415 });
  }

  const id = crypto.randomUUID();
  const pdfName = file.name || "upload.pdf";
  const sizeBytes = typeof file.size === "number" ? file.size : 0;

  await sql/* sql */`
    INSERT INTO pdf_docs (id, pdf_name, size_bytes)
    VALUES (${id}, ${pdfName}, ${sizeBytes})
    ON CONFLICT (pdf_name) DO UPDATE
      SET size_bytes = EXCLUDED.size_bytes,
          updated_at = now();
  `;

  return NextResponse.json({ ok: true, doc: { id, pdf_name: pdfName, size_bytes: sizeBytes } });
}

// GET /api/pdfs
export async function GET() {
  const rows = await sql/* sql */`
    SELECT id, pdf_name, size_bytes, uploaded_by, created_at, updated_at
    FROM pdf_docs
    ORDER BY updated_at DESC;
  `;
  return NextResponse.json({ items: rows });
}
