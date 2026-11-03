import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wānaka basin — colour configurator",
  description: "Non-official visual demo of the Consculpt Wānaka fluted concrete basin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
