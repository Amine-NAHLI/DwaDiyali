import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/app-state";

export const metadata: Metadata = {
  title: "DwaDiyali (دوا ديالي) | Notices Médicales Claires & Dr. Pilly",
  description: "DwaDiyali vous aide à comprendre vos médicaments en Darija, Arabe, Français ou Anglais avec Dr. Pilly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
