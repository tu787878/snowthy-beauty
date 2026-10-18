import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum | Snowthy Beauty",
  description: "Impressum und Kontaktangaben von Snowthy Beauty in Regensburg.",
};

export default function ImpressumLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
