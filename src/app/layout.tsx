import type { Metadata, Viewport } from "next";
import { Inter, Sora, Source_Sans_3 } from "next/font/google";
import { Providers } from "@/components/providers";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const title = "SonicMint: join the waitlist";
const description = "A new way to create and experience music. Join the SonicMint waitlist.";

export const metadata: Metadata = {
  // Share-preview image links are built from this.
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "SonicMint",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "SonicMint", locale: "en_US", url: "/", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#0b0d10",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${sourceSans.variable} ${inter.variable} antialiased`}
    >
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
