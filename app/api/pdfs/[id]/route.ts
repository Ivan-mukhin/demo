// app/api/pdfs/[id]/route.ts
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

const sql = neon(process.env.DATABASE_URL!);

// DELETE /api/pdfs/:id
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const result = await sql/* sql */`
    DELETE FROM pdf_docs WHERE id = ${params.id} RETURNING id;
  `;
  if (!result.length) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
