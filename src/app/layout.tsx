import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Med-Tip | Notices Médicales Intelligentes & Mascotte IA",
  description: "Comprenez vos médicaments facilement avec votre guide médical 3D interactif et multilingue.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}

