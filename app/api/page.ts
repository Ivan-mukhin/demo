// app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";

type Doc = {
  id: string;
  pdf_name: string;
  size_bytes: number;
  uploaded_by?: string | null;
  created_at: string;
  updated_at: string;
};

export default function DashboardPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [busy, setBusy] = useState(false);

  async function fetchDocs() {
    const r = await fetch("/api/pdfs", { cache: "no-store" });
    const j = await r.json();
    setDocs(j.items || []);
  }

  useEffect(() => {
    fetchDocs();
  }, []);

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("file") as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);

    setBusy(true);
    try {
      const r = await fetch("/api/pdfs", { method: "POST", body: fd });
      if (!r.ok) throw new Error(await r.text());
      await fetchDocs();
      input.value = "";
    } catch (err) {
      alert("Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this PDF record?")) return;
    const r = await fetch(`/api/pdfs/${id}`, { method: "DELETE" });
    if (!r.ok) {
      alert("Delete failed");
      return;
    }
    await fetchDocs();
  }

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto">
      <section className="border rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-3">Add a PDF</h2>
        <form onSubmit={onUpload} className="flex items-center gap-3">
          <input
            name="file"
            type="file"
            accept="application/pdf"
            required
            className="file:mr-3 file:px-3 file:py-2 file:border file:rounded file:bg-white"
          />
          <button
            disabled={busy}
            className="px-4 py-2 rounded border hover:bg-gray-50 disabled:opacity-50"
          >
            {busy ? "Uploading…" : "Upload"}
          </button>
        </form>
      </section>

      <section className="border rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-3">Uploaded PDFs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border p-2 text-left">PDF Name</th>
                <th className="border p-2 text-right">Size (KB)</th>
                <th className="border p-2">Uploaded By</th>
                <th className="border p-2">Updated</th>
                <th className="border p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.length ? (
                docs.map((d) => (
                  <tr key={d.id}>
                    <td className="border p-2">{d.pdf_name}</td>
                    <td className="border p-2 text-right">
                      {Math.max(1, Math.round(d.size_bytes / 1024))}
                    </td>
                    <td className="border p-2 text-center">
                      {d.uploaded_by ?? "—"}
                    </td>
                    <td className="border p-2">
                      {new Date(d.updated_at).toLocaleString()}
                    </td>
                    <td className="border p-2">
                      <button
                        onClick={() => onDelete(d.id)}
                        className="px-3 py-1 rounded border hover:bg-gray-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border p-2 text-center" colSpan={5}>
                    No PDFs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
