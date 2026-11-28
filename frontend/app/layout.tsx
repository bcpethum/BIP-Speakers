import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BIP Speakers | Speaker Parts & Repair",
  description: "Genuine speaker parts and expert repair delivered to your door.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
