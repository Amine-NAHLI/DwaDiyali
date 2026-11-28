import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/app-state";

export const metadata: Metadata = {
  title: "Med-Tip | Notices Médicales Claires & Mascotte Dr. Pilly",
  description: "Comprenez facilement vos médicaments en Darija, Arabe, Français ou Anglais.",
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
