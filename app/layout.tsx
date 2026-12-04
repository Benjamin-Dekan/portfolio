import type { Metadata, Viewport } from "next";
import { DM_Mono, Mona_Sans } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

// Mona Sans for all the words; DM Mono only for the lettering on the drawing.
const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // other pages set their own title, which reads "All projects · Benjamin Dekan"
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1622",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} ${dmMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
