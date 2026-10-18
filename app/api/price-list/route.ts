import { isAdmin } from "@/lib/admin-auth";
import { isPdf, MAX_PDF_BYTES, pdfFilename } from "@/lib/price-list";

export const dynamic = "force-dynamic";

async function database() {
  const { env } = await import("cloudflare:workers");
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS price_document (id INTEGER PRIMARY KEY CHECK (id = 1), filename TEXT NOT NULL, size INTEGER NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS price_document_chunks (position INTEGER PRIMARY KEY, data BLOB NOT NULL)"),
  ]);
  return env.DB;
}

export async function GET(request: Request) {
  try {
    const db = await database();
    if (new URL(request.url).searchParams.has("info")) {
      const row = await db.prepare("SELECT filename, size FROM price_document WHERE id = 1").first();
      return Response.json(row ?? { filename: null }, { headers: { "Cache-Control": "no-store" } });
    }
    const { results } = await db.prepare("SELECT d.filename, c.data FROM price_document d CROSS JOIN price_document_chunks c WHERE d.id = 1 ORDER BY c.position").all();
    if (!results.length) return new Response("Noch keine Preisliste verfügbar.", { status: 404 });
    const parts = results.map((row: { data: number[] | ArrayBuffer }) => new Uint8Array(row.data));
    const body = new Uint8Array(parts.reduce((size: number, part: Uint8Array) => size + part.length, 0));
    let offset = 0;
    for (const part of parts) { body.set(part, offset); offset += part.length; }
    return new Response(body, { headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Preisliste.pdf"; filename*=UTF-8''${encodeURIComponent(String(results[0].filename)).replace(/'/g, "%27")}`,
      "Content-Length": String(body.length),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    } });
  } catch { return Response.json({ error: "Preisliste konnte nicht geladen werden." }, { status: 503 }); }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Bitte erneut anmelden." }, { status: 401 });
  if (request.headers.get("content-type") !== "application/pdf") return Response.json({ error: "Bitte eine PDF-Datei auswählen." }, { status: 400 });
  // Bound streamed input before buffering it, including requests without Content-Length.
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "Die Datei ist leer." }, { status: 400 });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_PDF_BYTES) { await reader.cancel(); return Response.json({ error: "Die PDF darf maximal 5 MB groß sein." }, { status: 413 }); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    if (!isPdf(bytes)) return Response.json({ error: "Bitte eine gültige PDF-Datei auswählen." }, { status: 400 });
    const filename = pdfFilename(decodeURIComponent(request.headers.get("x-file-name") || "Preisliste.pdf"));
    const db = await database();
    const statements = [db.prepare("DELETE FROM price_document_chunks"), db.prepare("INSERT INTO price_document (id, filename, size) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET filename = excluded.filename, size = excluded.size").bind(filename, size)];
    for (let start = 0; start < size; start += 256 * 1024) {
      statements.push(db.prepare("INSERT INTO price_document_chunks (position, data) VALUES (?, ?)").bind(start, bytes.slice(start, start + 256 * 1024).buffer));
    }
    await db.batch(statements);
    return Response.json({ filename, size });
  } catch { return Response.json({ error: "Upload fehlgeschlagen. Bitte erneut versuchen." }, { status: 500 }); }
}
