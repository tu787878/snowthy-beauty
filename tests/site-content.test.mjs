import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/site-content.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { galleryCategories, changeCategory, normalizeSiteContent, defaultSiteContent, validImageSource } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("older saved content retains default background and gallery", () => {
  const content = normalizeSiteContent({ heroTitle: "Existing title" });
  assert.equal(content.heroTitle, "Existing title");
  assert.equal(content.heroImage, defaultSiteContent.heroImage);
  assert.deepEqual(content.galleryPhotos, defaultSiteContent.galleryPhotos);
});

test("media settings survive normalization including order and hidden or empty galleries", () => {
  const settings = { heroImage: "https://example.com/bg.jpg", galleryEnabled: false, galleryMode: "slideshow", galleryInterval: 8, galleryTitle: "Photos", galleryText: "Our studio", galleryPhotos: [{ src: "/second.jpg", alt: "Second", caption: "Two" }, { src: "/first.jpg", alt: "First", caption: "One" }] };
  const content = normalizeSiteContent(settings);
  for (const key of Object.keys(settings)) assert.deepEqual(content[key], settings[key]);
  assert.deepEqual(normalizeSiteContent({ galleryPhotos: [] }).galleryPhotos, []);
});

test("invalid image sources and unbounded galleries are rejected", () => {
  for (const src of ["javascript:alert(1)", "//example.com/a.jpg", "/\\example.com/a.jpg", "data:image/svg+xml;base64,AAAA", "https://example.com/" + "a".repeat(65000)]) assert.equal(validImageSource(src), false);
  assert.equal(validImageSource("data:image/jpeg;base64,YWJj"), true);
  const content = normalizeSiteContent({ heroImage: "javascript:bad", galleryInterval: -1, galleryPhotos: [null, { src: "javascript:bad" }, { src: "/ok.jpg" }] });
  assert.equal(content.heroImage, defaultSiteContent.heroImage);
  assert.equal(content.galleryInterval, 3);
  assert.deepEqual(content.galleryPhotos, [{ src: "/ok.jpg", alt: "", caption: "" }]);
  assert.equal(normalizeSiteContent({ galleryPhotos: Array(20).fill({ src: "/ok.jpg" }) }).galleryPhotos.length, 12);
});

test("studio gallery is independent and older content starts with no studio photos", () => {
  assert.deepEqual(normalizeSiteContent({}).studioGalleryPhotos, []);
  const content = normalizeSiteContent({
    galleryMode: "grid", galleryPhotos: [{ src: "/work.jpg" }],
    studioGalleryMode: "slideshow", studioGalleryInterval: 9,
    studioGalleryPhotos: [{ src: "/studio.jpg", alt: "Studio", caption: "" }, { src: "javascript:bad" }],
  });
  assert.equal(content.galleryMode, "grid");
  assert.equal(content.galleryPhotos[0].src, "/work.jpg");
  assert.equal(content.studioGalleryMode, "slideshow");
  assert.equal(content.studioGalleryInterval, 9);
  assert.deepEqual(content.studioGalleryPhotos, [{ src: "/studio.jpg", alt: "Studio", caption: "" }]);
});

test("photo categories survive saving and clearing in both galleries", () => {
  const content = normalizeSiteContent({
    galleryPhotos: [{ src: "/work.jpg", category: "  Nägel  " }, { src: "/other.jpg", category: 12 }],
    studioGalleryPhotos: [{ src: "/studio.jpg", category: "Studio" }],
  });
  const saved = normalizeSiteContent(JSON.parse(JSON.stringify(content)));
  assert.deepEqual(saved.galleryPhotos[0].categories, ["Nägel"]);
  assert.equal(saved.galleryPhotos[1].categories, undefined);
  assert.deepEqual(saved.studioGalleryPhotos[0].categories, ["Studio"]);
  saved.galleryPhotos[0].categories = [];
  assert.equal(normalizeSiteContent(saved).galleryPhotos[0].categories, undefined);
});

test("shared categories retain unused names and import existing photo labels", () => {
  const saved = normalizeSiteContent({
    categories: ["  Neu ", null, "Neu", "", 4],
    galleryPhotos: [{ src: "/work.jpg", category: "Gel" }],
    studioGalleryPhotos: [{ src: "/room.jpg", category: "Studio" }],
  });
  assert.deepEqual(normalizeSiteContent(saved).categories, ["Neu", "Gel", "Studio"]);
});

test("renaming and deleting a shared category updates both galleries without removing photos", () => {
  const saved = normalizeSiteContent({
    galleryPhotos: [{ src: "/work.jpg", category: "Gel" }, { src: "/b.jpg", category: "B" }],
    studioGalleryPhotos: [{ src: "/room.jpg", category: "Gel" }],
  });
  const renamed = changeCategory(saved, "Gel", "Nägel");
  assert.deepEqual(renamed.categories, ["Nägel", "B"]);
  assert.deepEqual(renamed.galleryPhotos[0].categories, ["Nägel"]);
  assert.deepEqual(renamed.studioGalleryPhotos[0].categories, ["Nägel"]);
  const deleted = normalizeSiteContent(changeCategory(renamed, "Nägel", ""));
  assert.deepEqual(deleted.categories, ["B"]);
  assert.deepEqual(deleted.galleryPhotos.map(p => p.src), ["/work.jpg", "/b.jpg"]);
  assert.equal(deleted.galleryPhotos[0].categories, undefined);
  assert.equal(deleted.studioGalleryPhotos[0].src, "/room.jpg");
  assert.equal(deleted.studioGalleryPhotos[0].categories, undefined);
});

test("multiple categories persist, rename and clear independently across galleries", () => {
  const saved = normalizeSiteContent({
    galleryPhotos: [{ src: "/work.jpg", categories: [" Gel ", "B", "Gel", null, ""] }],
    studioGalleryPhotos: [{ src: "/room.jpg", categories: ["Gel", "C"] }],
  });
  assert.deepEqual(galleryCategories(saved.galleryPhotos), ["Gel", "B"]);
  const renamed = changeCategory(saved, "Gel", "A");
  const restored = normalizeSiteContent(JSON.parse(JSON.stringify(renamed)));
  assert.deepEqual(restored.galleryPhotos[0].categories, ["A", "B"]);
  assert.deepEqual(restored.studioGalleryPhotos[0].categories, ["A", "C"]);
  const deleted = normalizeSiteContent(changeCategory(restored, "A", ""));
  assert.deepEqual(deleted.galleryPhotos[0].categories, ["B"]);
  assert.deepEqual(deleted.studioGalleryPhotos[0].categories, ["C"]);
  assert.deepEqual(normalizeSiteContent({galleryPhotos: [{src: "/x", category: "old", categories: []}]}).categories, []);
});
