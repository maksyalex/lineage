import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lineage — Records management for the AI age",
  description:
    "Apply ISO 15489 records management principles to AI outputs, news, and online content. Detect bias, misinformation and disinformation with an auditable trust report.",
  openGraph: {
    title: "Lineage",
    description: "Records management principles for AI-era content.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-950 text-gold-100 font-sans antialiased">
        <div className="grain" />
        {children}
      </body>
    </html>
  );
}
