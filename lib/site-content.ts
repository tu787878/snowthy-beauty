export type EditableService = {
  title: string;
  text: string;
};

export type OpeningHour = {
  day: string;
  hours: string;
};

export type GalleryPhoto = { src: string; alt: string; caption: string; categories?: string[] };

export function validImageSource(value: unknown): value is string {
  return typeof value === "string" && value.length <= 65000 && (/^\/(?![\/\\])[^\s\\]*$/.test(value) || /^https:\/\/[^\s]+$/i.test(value) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value));
}

export type SiteContent = {
  logoImage: string;
  bookingQrImage: string;
  heroImage: string;
  studioImage: string;
  categories: string[];
  galleryEnabled: boolean;
  galleryTitle: string;
  galleryText: string;
  galleryMode: "grid" | "slideshow";
  galleryInterval: number;
  galleryPhotos: GalleryPhoto[];
  studioGalleryEnabled: boolean;
  studioGalleryTitle: string;
  studioGalleryText: string;
  studioGalleryMode: "grid" | "slideshow";
  studioGalleryInterval: number;
  studioGalleryPhotos: GalleryPhoto[];
  colorTheme: string;
  primaryColor: string;
  heroEyebrow: string;
  heroTitle: string;
  heroAccent: string;
  heroLead: string;
  introEyebrow: string;
  introTitle: string;
  introAccent: string;
  introParagraphs: string[];
  servicesEyebrow: string;
  servicesTitle: string;
  servicesAccent: string;
  services: EditableService[];
  studioEyebrow: string;
  studioTitle: string;
  studioAccent: string;
  studioText: string;
  bookingEyebrow: string;
  bookingTitle: string;
  bookingAccent: string;
  bookingText: string;
  bookingUrl: string;
  address: string;
  openingHours: OpeningHour[];
  privacyText: string;
  imprintBusinessName: string;
  imprintOwnerName: string;
  imprintAddress: string;
  imprintPhone: string;
  imprintEmail: string;
  imprintVatId: string;
  imprintResponsibleName: string;
  imprintAdditionalText: string;
  imprintDisputeText: string;
};

export const colorPresets = [
  { id: "interior", name: "Interior Blush", note: "Farben aus dem Referenzfoto", primary: "#B38F88", colors: ["#E9E3DF", "#9A918C", "#B38F88", "#444348"] },
  { id: "luxe", name: "Black Gold Rose", note: "Schwarz, Weiß, Gold & Rosa", primary: "#D8A7B1", colors: ["#FAFAF7", "#C8A35D", "#D8A7B1", "#111111"] },
  { id: "champagne", name: "Champagne Nude", note: "Warm, elegant & natürlich", primary: "#D7B9A3", colors: ["#F5EFE8", "#A79382", "#D7B9A3", "#4A3C35"] },
  { id: "berry", name: "Berry Rose", note: "Feminin, modern & ausdrucksstark", primary: "#C79AA8", colors: ["#F7EAEE", "#A87483", "#C79AA8", "#4A2834"] },
  { id: "sage", name: "Sage Spa", note: "Ruhig, clean & entspannend", primary: "#9BA58F", colors: ["#F1F0EA", "#9BA58F", "#D7B5AA", "#3C4B43"] },
  { id: "mocha", name: "Mocha Gloss", note: "Cremig, warm & luxuriös", primary: "#C58D7B", colors: ["#F5EDE4", "#B49A88", "#C58D7B", "#49362F"] },
  { id: "lavender", name: "Lavender Pearl", note: "Zart, elegant & besonders", primary: "#C6AFCB", colors: ["#F4F0F6", "#9B91A4", "#C6AFCB", "#403747"] },
  { id: "coral", name: "Coral Clay", note: "Frisch, freundlich & modern", primary: "#DE947E", colors: ["#FFF0EA", "#B48676", "#DE947E", "#53352E"] },
  { id: "ice", name: "Ice Blue", note: "Klar, edel & minimalistisch", primary: "#ADC8D0", colors: ["#EEF4F6", "#8399A1", "#ADC8D0", "#2D4148"] },
] as const;

export const defaultSiteContent: SiteContent = {
  logoImage: "/snowthy-logo.png",
  bookingQrImage: "/snowthy-planity-qr.jpg",
  studioImage: "",
  heroImage: "/snowthy-hero-background-gold-original.png",
  categories: [],
  galleryEnabled: true,
  galleryTitle: "Mit Liebe zum Detail.",
  galleryText: "Lass dich von meinen bisherigen Arbeiten inspirieren und entdecke die Ergebnisse verschiedener Behandlungen.",
  galleryMode: "grid",
  galleryInterval: 5,
  galleryPhotos: [{ src: "/snowthy-gallery.png", alt: "Ausgewählte Nagelbehandlungen bei Snowthy Beauty: Lackierung, Naturnagel-Look und Gelmodellage", caption: "" }],
  studioGalleryEnabled: true,
  studioGalleryTitle: "Einblicke in unser Studio.",
  studioGalleryText: "",
  studioGalleryMode: "grid",
  studioGalleryInterval: 5,
  studioGalleryPhotos: [],
  colorTheme: "interior",
  primaryColor: "#B38F88",
  heroEyebrow: "Maniküre · Wimpern · Pediküre",
  heroTitle: "Deine Auszeit.",
  heroAccent: "Deine Schönheit.",
  heroLead: "Dein Ort für Schönheit, Entspannung & Selfcare",
  introEyebrow: "Willkommen bei Snowthy Beauty",
  introTitle: "Kleine Details.",
  introAccent: "Große Wirkung.",
  introParagraphs: [
    "Gönn dir eine Auszeit vom Alltag und genieße entspannte Momente in einer angenehmen Atmosphäre. Bei Snowthy Beauty dreht sich alles um gepflegte Nägel, wunderschöne Wimpern und dein persönliches Wohlbefinden.",
    "Mit viel Liebe zum Detail, hochwertigen Produkten und sorgfältiger Arbeit sorge ich dafür, dass deine Hände, Füße und Wimpern perfekt in Szene gesetzt werden. Ob natürliche Eleganz oder ein individueller Look – gemeinsam finden wir das Ergebnis, das zu dir passt.",
    "Mein Ziel ist es, dass du mein Studio mit einem Lächeln verlässt und dich rundum gepflegt und selbstbewusst fühlst. Denn manchmal sind es die kleinen Details, die den größten Unterschied machen.",
  ],
  servicesEyebrow: "Meine Leistungen",
  servicesTitle: "Schönheit, die sich",
  servicesAccent: "nach dir anfühlt.",
  services: [
    { title: "Maniküre & Naturnagelverstärkung", text: "Schöne, gepflegte Hände sind deine Visitenkarte. Mit einer professionellen Maniküre und einer Naturnagelverstärkung sorge ich für gesunde, stabile und natürlich schöne Nägel." },
    { title: "Gelmodellage", text: "Ob brüchige Nägel, Nagelbeißer oder der Wunsch nach perfekt geformten Nägeln – eine Gelmodellage verleiht deinen Händen ein dauerhaft gepflegtes Aussehen." },
    { title: "Pediküre", text: "Gepflegte Füße gehören zu einem rundum gepflegten Erscheinungsbild. Genieße eine wohltuende Fußpflege und wähle auf Wunsch einen langanhaltenden Farblack mit CND Shellac." },
    { title: "Wimpernverlängerung", text: "Ein ausdrucksstarker Blick – jeden Tag. Mit einer professionellen Wimpernverlängerung erhältst du volle, lange und perfekt geschwungene Wimpern." },
    { title: "Wimpernlifting", text: "Du bevorzugst einen natürlichen Look? Ein Wimpernlifting hebt und formt deine eigenen Wimpern und sorgt für einen offenen, strahlenden Blick – ganz ohne künstliche Wimpern." },
  ],
  studioEyebrow: "Unser Studio",
  studioTitle: "Ein Ort zum",
  studioAccent: "Ankommen.",
  studioText: "In meinem liebevoll eingerichteten Studio erwartet dich eine entspannte Atmosphäre, in der du den Alltag hinter dir lassen kannst. Hygiene, Qualität und deine Zufriedenheit stehen bei jeder Behandlung an erster Stelle. Dein Wohlbefinden liegt mir besonders am Herzen – denn jede Auszeit sollte etwas Besonderes sein.",
  bookingEyebrow: "Termin buchen",
  bookingTitle: "Zeit für dich",
  bookingAccent: "beginnt hier.",
  bookingText: "Du möchtest dir eine Auszeit gönnen? Buche deinen Wunschtermin ganz einfach und freue dich auf entspannte Momente sowie professionelle Beauty-Behandlungen.",
  bookingUrl: "https://www.planity.com/de-DE/snowthy-beauty-93059-regensburg",
  address: "Holzgartenstraße 2, 93059 Regensburg",
  openingHours: [
    { day: "Montag", hours: "08:30 – 17:00" },
    { day: "Dienstag", hours: "08:30 – 17:00" },
    { day: "Mittwoch", hours: "08:30 – 17:00" },
    { day: "Donnerstag", hours: "08:30 – 17:00" },
    { day: "Freitag", hours: "08:30 – 17:00" },
    { day: "Samstag", hours: "09:00 – 14:00" },
    { day: "Sonntag", hours: "Geschlossen" },
  ],
  privacyText: `1. Verantwortliche Person

Snowthy Beauty
[Vor- und Nachname der Inhaberin / vollständige Firmierung]
Holzgartenstraße 2
93059 Regensburg
Deutschland
E-Mail: [E-Mail-Adresse]
Telefon: [Telefonnummer, sofern gewünscht]

2. Aufruf unserer Website und Hosting

Beim Aufruf unserer Website werden technisch erforderliche Daten verarbeitet. Dazu können insbesondere Ihre IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Seiten, Browserinformationen, Betriebssystem sowie die zuvor besuchte Seite gehören.

Die Verarbeitung dient der Bereitstellung unserer Website, ihrer Stabilität und Sicherheit sowie der Erkennung und Behebung technischer Fehler. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse liegt im sicheren und zuverlässigen Betrieb unseres Internetangebots.

Für das Hosting und die Auslieferung der Website nutzen wir Cloudflare. Dabei kann eine Verarbeitung personenbezogener Daten außerhalb der Europäischen Union, insbesondere in den USA, stattfinden.

[Vertragspartner mit vollständiger Anschrift, geltende Vereinbarung zur Auftragsverarbeitung und tatsächlich anwendbare Garantien für Drittlandübermittlungen ergänzen.]

Technische Protokolldaten werden nach [tatsächliche Speicherdauer ergänzen] gelöscht, sofern eine längere Speicherung nicht zur Aufklärung eines Sicherheitsvorfalls erforderlich ist.

Informationen zu den vertraglichen Datenschutzregelungen: https://www.cloudflare.com/cloudflare-customer-dpa/

3. Kontaktaufnahme

Wenn Sie uns per E-Mail oder telefonisch kontaktieren, verarbeiten wir die von Ihnen mitgeteilten Daten zur Bearbeitung Ihrer Anfrage. Dazu können Ihr Name, Ihre Kontaktdaten und der Inhalt Ihrer Nachricht gehören.

Bei Anfragen zu einer Behandlung oder einem Termin erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO. Sonstige Anfragen bearbeiten wir auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse besteht in der Beantwortung Ihrer Nachricht.

Wir löschen die Daten, sobald Ihre Anfrage abschließend bearbeitet wurde und keine gesetzlichen Aufbewahrungspflichten oder sonstigen rechtlichen Gründe für eine weitere Speicherung bestehen.

4. Terminbuchung über Planity

Unsere Website enthält Links zur externen Buchungsplattform Planity. Wenn Sie einen solchen Link anklicken, verlassen Sie unsere Website. Die anschließende Datenverarbeitung auf der Plattform richtet sich nach den dort bereitgestellten Datenschutzhinweisen.

Soweit wir Ihre Buchungsdaten zur Terminplanung und Durchführung der gebuchten Leistung erhalten, verarbeiten wir insbesondere Ihren Namen, Ihre Kontaktdaten sowie Angaben zum gebuchten Termin und zur gewünschten Behandlung. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.

[Die konkrete Rolle von Planity, den Vertragspartner, den Link zu dessen Datenschutzhinweisen und die tatsächlichen Löschfristen für Buchungsdaten ergänzen.]

5. Google Maps

Unsere Website enthält einen externen Link zu Google Maps, über den Sie unseren Standort aufrufen können. Eine Karte ist auf unserer Website nicht eingebettet.

Erst wenn Sie den Link öffnen, gelangen Sie zum Angebot von Google. Für die dortige Verarbeitung Ihrer Daten gelten die Datenschutzhinweise von Google: https://policies.google.com/privacy?hl=de

6. Schriftarten von Google Fonts

[Dieser Abschnitt muss vor Veröffentlichung technisch und rechtlich abschließend geklärt werden.]

Die Website lädt derzeit Schriftarten über die Server von Google. Hierbei wird eine Verbindung zu Google hergestellt, wobei insbesondere Ihre IP-Adresse und technische Anfragedaten übermittelt werden können.

[Zutreffenden Anbieter, Rechtsgrundlage, gegebenenfalls Einwilligungsverfahren, Speicherdauer und Garantien für Drittlandübermittlungen ergänzen. Bei Umstellung auf lokal gespeicherte Schriftarten diesen Abschnitt entsprechend ersetzen.]

7. Cookies und Website-Verwaltung

Für die Anmeldung im geschützten Verwaltungsbereich setzen wir das Cookie „snowthy-admin“ ein. Es dient der Authentifizierung berechtigter Administratoren und hat eine maximale Gültigkeit von acht Stunden. Beim Abmelden wird es gelöscht.

Die Speicherung beziehungsweise das Auslesen erfolgt nach § 25 Abs. 2 Nr. 2 TDDDG, soweit dies für den ausdrücklich gewünschten Anmeldedienst unbedingt erforderlich ist. Die damit verbundene Verarbeitung personenbezogener Daten beruht auf Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse besteht im Schutz der Website vor unbefugten Änderungen.

8. Ihre Rechte

Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit.

Soweit eine Verarbeitung auf Ihrer Einwilligung beruht, können Sie diese jederzeit mit Wirkung für die Zukunft widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt unberührt.

Wenn wir Ihre Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO verarbeiten, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, Widerspruch gegen diese Verarbeitung einlegen. Gegen eine Verarbeitung für Direktwerbung können Sie jederzeit Widerspruch einlegen.

Zur Ausübung Ihrer Rechte können Sie sich über die oben genannten Kontaktdaten an uns wenden.

9. Beschwerderecht

Sie haben das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren. Für private Unternehmen in Bayern ist grundsätzlich das Bayerische Landesamt für Datenschutzaufsicht zuständig:

Bayerisches Landesamt für Datenschutzaufsicht
Promenade 18
91522 Ansbach
Kontakt und Beschwerdemöglichkeit: https://www.lda.bayern.de/de/beschwerde.html

Stand: Oktober 2026`,
  imprintBusinessName: "Snowthy Beauty",
  imprintOwnerName: "",
  imprintAddress: "Holzgartenstraße 2\n93059 Regensburg\nDeutschland",
  imprintPhone: "",
  imprintEmail: "",
  imprintVatId: "",
  imprintResponsibleName: "",
  imprintAdditionalText: "",
  imprintDisputeText: "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
};

function cleanCategories(names: unknown[]) {
  return Array.from(new Set(names
    .filter((name): name is string => typeof name === "string")
    .map(name => name.trim().slice(0, 48).trim())
    .filter(Boolean)));
}

export function galleryCategories(photos: GalleryPhoto[]) {
  return cleanCategories(photos.flatMap(photo => photo.categories ?? []));
}

export function changeCategory(content: SiteContent, from: string, to: string): SiteContent {
  const rename = (names: string[]) => names.map(name => name === from ? to : name).filter(Boolean);
  const update = (photo: GalleryPhoto) => photo.categories?.includes(from)
    ? { ...photo, categories: rename(photo.categories) }
    : photo;
  return {
    ...content,
    categories: rename(content.categories),
    galleryPhotos: content.galleryPhotos.map(update),
    studioGalleryPhotos: content.studioGalleryPhotos.map(update),
  };
}

function normalizePhotos(photos: (GalleryPhoto & { category?: unknown })[]): GalleryPhoto[] {
  return photos.slice(0, 12).filter(photo => photo && validImageSource(photo.src)).map(photo => {
    // An explicit empty list also clears any legacy single category.
    const categories = cleanCategories(Array.isArray(photo.categories) ? photo.categories : [photo.category]);
    return {
      src: photo.src,
      alt: typeof photo.alt === "string" ? photo.alt : "",
      caption: typeof photo.caption === "string" ? photo.caption : "",
      ...(categories.length ? { categories } : {}),
    };
  });
}

export function normalizeSiteContent(value: unknown): SiteContent {
  if (!value || typeof value !== "object") return defaultSiteContent;
  const candidate = value as Partial<SiteContent>;
  const galleryPhotos = Array.isArray(candidate.galleryPhotos) ? normalizePhotos(candidate.galleryPhotos) : defaultSiteContent.galleryPhotos;
  const studioGalleryPhotos = Array.isArray(candidate.studioGalleryPhotos) ? normalizePhotos(candidate.studioGalleryPhotos) : defaultSiteContent.studioGalleryPhotos;
  // Import labels from photos saved before the shared category list existed.
  const names = Array.isArray(candidate.categories) ? candidate.categories : [];
  const categories = cleanCategories([...names, ...galleryCategories([...galleryPhotos, ...studioGalleryPhotos])]);
  return {
    ...defaultSiteContent,
    ...candidate,
    categories,
    logoImage: validImageSource(candidate.logoImage) ? candidate.logoImage : defaultSiteContent.logoImage,
    bookingQrImage: validImageSource(candidate.bookingQrImage) ? candidate.bookingQrImage : defaultSiteContent.bookingQrImage,
    studioImage: validImageSource(candidate.studioImage) ? candidate.studioImage : "",
    heroImage: validImageSource(candidate.heroImage) ? candidate.heroImage : defaultSiteContent.heroImage,
    galleryEnabled: typeof candidate.galleryEnabled === "boolean" ? candidate.galleryEnabled : true,
    galleryTitle: typeof candidate.galleryTitle === "string" ? candidate.galleryTitle : defaultSiteContent.galleryTitle,
    galleryText: typeof candidate.galleryText === "string" ? candidate.galleryText : defaultSiteContent.galleryText,
    galleryMode: candidate.galleryMode === "slideshow" ? "slideshow" : "grid",
    galleryInterval: typeof candidate.galleryInterval === "number" && Number.isFinite(candidate.galleryInterval) ? Math.max(3, Math.min(15, candidate.galleryInterval)) : 5,
    galleryPhotos,
    studioGalleryEnabled: typeof candidate.studioGalleryEnabled === "boolean" ? candidate.studioGalleryEnabled : true,
    studioGalleryTitle: typeof candidate.studioGalleryTitle === "string" ? candidate.studioGalleryTitle : defaultSiteContent.studioGalleryTitle,
    studioGalleryText: typeof candidate.studioGalleryText === "string" ? candidate.studioGalleryText : defaultSiteContent.studioGalleryText,
    studioGalleryMode: candidate.studioGalleryMode === "slideshow" ? "slideshow" : "grid",
    studioGalleryInterval: typeof candidate.studioGalleryInterval === "number" && Number.isFinite(candidate.studioGalleryInterval) ? Math.max(3, Math.min(15, candidate.studioGalleryInterval)) : 5,
    studioGalleryPhotos,
    colorTheme: candidate.colorTheme === "custom" || colorPresets.some((preset) => preset.id === candidate.colorTheme) ? candidate.colorTheme! : defaultSiteContent.colorTheme,
    primaryColor: /^#[0-9A-Fa-f]{6}$/.test(candidate.primaryColor ?? "") ? candidate.primaryColor! : defaultSiteContent.primaryColor,
    bookingUrl: /^https:\/\//i.test(candidate.bookingUrl ?? "") ? candidate.bookingUrl! : defaultSiteContent.bookingUrl,
    address: typeof candidate.address === "string" ? candidate.address : defaultSiteContent.address,
    privacyText: typeof candidate.privacyText === "string" ? candidate.privacyText : defaultSiteContent.privacyText,
    imprintBusinessName: typeof candidate.imprintBusinessName === "string" ? candidate.imprintBusinessName : defaultSiteContent.imprintBusinessName,
    imprintOwnerName: typeof candidate.imprintOwnerName === "string" ? candidate.imprintOwnerName : defaultSiteContent.imprintOwnerName,
    imprintAddress: typeof candidate.imprintAddress === "string" ? candidate.imprintAddress : defaultSiteContent.imprintAddress,
    imprintPhone: typeof candidate.imprintPhone === "string" ? candidate.imprintPhone : defaultSiteContent.imprintPhone,
    imprintEmail: typeof candidate.imprintEmail === "string" ? candidate.imprintEmail : defaultSiteContent.imprintEmail,
    imprintVatId: typeof candidate.imprintVatId === "string" ? candidate.imprintVatId : defaultSiteContent.imprintVatId,
    imprintResponsibleName: typeof candidate.imprintResponsibleName === "string" ? candidate.imprintResponsibleName : defaultSiteContent.imprintResponsibleName,
    imprintAdditionalText: typeof candidate.imprintAdditionalText === "string" ? candidate.imprintAdditionalText : defaultSiteContent.imprintAdditionalText,
    imprintDisputeText: typeof candidate.imprintDisputeText === "string" ? candidate.imprintDisputeText : defaultSiteContent.imprintDisputeText,
    introParagraphs: Array.isArray(candidate.introParagraphs) ? candidate.introParagraphs.slice(0, 3).map(String) : defaultSiteContent.introParagraphs,
    services: Array.isArray(candidate.services) && candidate.services.length === 5
      ? candidate.services.map((service, index) => ({
          title: String(service?.title ?? defaultSiteContent.services[index].title),
          text: String(service?.text ?? defaultSiteContent.services[index].text),
        }))
      : defaultSiteContent.services,
    openingHours: Array.isArray(candidate.openingHours) && candidate.openingHours.length === 7
      ? candidate.openingHours.map((entry, index) => ({
          day: String(entry?.day ?? defaultSiteContent.openingHours[index].day),
          hours: String(entry?.hours ?? defaultSiteContent.openingHours[index].hours),
        }))
      : defaultSiteContent.openingHours,
  };
}

// Reuse the gallery presentation while keeping studio photos independently editable.
export function studioGalleryContent(content: SiteContent): SiteContent {
  return { ...content,
    galleryEnabled: content.studioGalleryEnabled,
    galleryTitle: content.studioGalleryTitle,
    galleryText: content.studioGalleryText,
    galleryMode: content.studioGalleryMode,
    galleryInterval: content.studioGalleryInterval,
    galleryPhotos: content.studioGalleryPhotos,
  };
}
