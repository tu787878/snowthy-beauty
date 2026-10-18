export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export function isPdf(bytes: Uint8Array) {
  return bytes.length > 5 && new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-";
}

export function pdfFilename(value: string) {
  return value.replace(/[\r\n\x00-\x1f]/g, "").slice(0, 180) || "Preisliste.pdf";
}
