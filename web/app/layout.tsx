import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaxMate",
  description: "Digital receipt records for UK sole traders",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
