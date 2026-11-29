import type { Metadata } from "next";
import { IBM_Plex_Mono, VT323 } from "next/font/google";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-retro",
});

export const metadata: Metadata = {
  title: "AFTERBOOT — The Things We Left Behind",
  description:
    "An interactive nostalgic psychological horror 404 experience built for Hack404.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexMono.variable} ${vt323.variable}`}>
      <body>{children}</body>
    </html>
  );
}
