import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

function moduleUrl(source) {
  return `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString("base64")}`;
}
const helperUrl = moduleUrl(await readFile(new URL("../lib/price-list.ts", import.meta.url), "utf8"));
const route = (await readFile(new URL("../app/api/price-list/route.ts", import.meta.url), "utf8"))
  .replace('import { isAdmin } from "@/lib/admin-auth";', 'const isAdmin = async () => globalThis.pdfTest.authorized;')
  .replace('"@/lib/price-list"', JSON.stringify(helperUrl))
  .replace('await import("cloudflare:workers")', '{ env: { DB: globalThis.pdfTest.db } }');
const { GET, PUT } = await import(moduleUrl(route));
const { MAX_PDF_BYTES } = await import(helperUrl);
let metadata = null;
let chunks = [];
globalThis.pdfTest = {
  authorized: true,
  db: {
    prepare(sql) {
      return { sql, args: [], bind(...args) { this.args = args; return this; },
        async first() { return metadata; },
        async all() { return { results: metadata ? chunks.map((data) => ({ filename: metadata.filename, data: Array.from(new Uint8Array(data)) })) : [] }; },
      };
    },
    async batch(statements) {
      for (const { sql, args } of statements) {
        if (sql.startsWith("DELETE")) chunks = [];
        if (sql.startsWith("INSERT INTO price_document (")) metadata = { filename: args[0], size: args[1] };
        if (sql.startsWith("INSERT INTO price_document_chunks")) chunks.push(args[1]);
      }
    },
  },
};
function upload(body, type = "application/pdf") {
  return PUT(new Request("https://example.com/api/price-list", { method: "PUT", headers: { "Content-Type": type, "X-File-Name": encodeURIComponent("Preise & Nägel.pdf") }, body }));
}

test("price PDF is absent before first upload", async () => {
  assert.equal((await GET(new Request("https://example.com/api/price-list"))).status, 404);
});
test("PDF upload requires administrator authentication", async () => {
  globalThis.pdfTest.authorized = false;
  assert.equal((await upload("%PDF-1.7")).status, 401);
  globalThis.pdfTest.authorized = true;
});
test("rejects non-PDF and oversized files", async () => {
  assert.equal((await upload("hello")).status, 400);
  assert.equal((await upload("%PDF-1.7", "text/html")).status, 400);
  assert.equal((await upload(new Uint8Array(MAX_PDF_BYTES + 1))).status, 413);
});
test("preserves PDF bytes across chunks and replaces the previous file", async () => {
  const bytes = new Uint8Array(700000).fill(42);
  bytes.set(new TextEncoder().encode("%PDF-1.7\n"));
  assert.equal((await upload(bytes)).status, 200);
  assert.equal(chunks.length, 3);
  const response = await GET(new Request("https://example.com/api/price-list"));
  assert.equal(response.headers.get("Content-Type"), "application/pdf");
  assert.match(response.headers.get("Content-Disposition"), /^inline;/);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), bytes);
  assert.equal((await upload("%PDF-1.7\nreplacement")).status, 200);
  assert.equal(chunks.length, 1);
  assert.equal(await (await GET(new Request("https://example.com/api/price-list"))).text(), "%PDF-1.7\nreplacement");
});
