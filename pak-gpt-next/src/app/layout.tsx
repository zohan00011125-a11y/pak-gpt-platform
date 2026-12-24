import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PAK GPT — AI Digital Workspace",
  description: "One Platform. Unlimited Intelligence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
