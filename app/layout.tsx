import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Santa’s Workshop | AI Gift Finder",
  description:
    "Find thoughtful gift ideas within your budget, with a little North Pole magic.",
};

export const viewport: Viewport = {
  themeColor: "#fff8ec",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
