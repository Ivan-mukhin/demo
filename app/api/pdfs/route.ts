// app/api/pdfs/route.ts
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import crypto from "crypto";
import { getServerSession } from "next-auth";

export const runtime = "nodejs";        // App Router: server functions
export const dynamic = "force-dynamic"; // avoid caching

const sql = neon(process.env.DATABASE_URL!);

// POST /api/pdfs  (multipart/form-data: file=<PDF>)
export async function POST(req: Request) {
  const session = await getServerSession(); // optional—works if your template wired Auth.js
  const form = await req.formData();
  const file = form.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "file required" }, { status: 400 });
  }
  // Minimal validation
  if (!file.type?.includes("pdf")) {
    return NextResponse.json({ error: "only application/pdf allowed" }, { status: 415 });
  }

  const id = crypto.randomUUID();
  const pdfName = file.name || "upload.pdf";
  const sizeBytes = typeof file.size === "number" ? file.size : 0;
  const uploadedBy = (session as any)?.user?.email ?? null;

  // Insert (or update if same name)
  await sql/* sql */`
    INSERT INTO pdf_docs (id, pdf_name, size_bytes, uploaded_by)
    VALUES (${id}, ${pdfName}, ${sizeBytes}, ${uploadedBy})
    ON CONFLICT (pdf_name) DO UPDATE
      SET size_bytes = EXCLUDED.size_bytes,
          updated_at = now();
  `;

  return NextResponse.json({
    ok: true,
    doc: { id, pdf_name: pdfName, size_bytes: sizeBytes, uploaded_by: uploadedBy },
  });
}

// GET /api/pdfs  (list all)
export async function GET() {
  const rows = await sql/* sql */`
    SELECT id, pdf_name, size_bytes, uploaded_by, created_at, updated_at
    FROM pdf_docs
    ORDER BY updated_at DESC;
  `;
  return NextResponse.json({ items: rows });
}
