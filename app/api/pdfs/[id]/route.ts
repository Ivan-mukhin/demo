// app/api/pdfs/[id]/route.ts
import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

const connectionString =
  process.env.POSTGRES_URL ?? process.env.DATABASE_URL ?? "";
if (!connectionString) throw new Error("Missing POSTGRES_URL or DATABASE_URL");

const sql = neon(connectionString);

// DELETE /api/pdfs/:id
export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }  // 👈 params is a Promise
) {
  const { id } = await ctx.params;          // 👈 await it

  const result = await sql/* sql */`
    DELETE FROM pdf_docs WHERE id = ${id} RETURNING id;
  `;
  if (!result.length) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
