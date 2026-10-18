import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutzerklärung | Snowthy Beauty",
  description: "Informationen zum Datenschutz bei Snowthy Beauty in Regensburg.",
};

export default function DatenschutzLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
