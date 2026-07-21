import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invar — The Commit Gate for Autonomous Work",
  description: "A semantic commit gate that prevents autonomous work from committing under stale policy or authority."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
