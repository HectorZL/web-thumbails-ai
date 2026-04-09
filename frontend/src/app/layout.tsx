import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gaming Thumbnail Generator | AI-Powered One-Click Thumbnails",
  description:
    "Create stunning gaming thumbnails in seconds. AI removes backgrounds, adds depth-of-field blur, and composes professional YouTube thumbnails automatically.",
  keywords: ["gaming", "thumbnail", "generator", "youtube", "ai", "background removal"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
