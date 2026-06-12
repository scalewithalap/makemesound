import type { Metadata } from "next";
import { DM_Sans, Bricolage_Grotesque, Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const heading = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${process.env.NEXT_PUBLIC_APP_NAME} — Transform Your Voice`,
  description:
    "AI-powered text transformer. Rewrite any message in 6 distinct tones.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", heading.variable, "font-sans", geist.variable)}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        {children}
        <Script
          src="https://app.lemonsqueezy.com/js/lemon.js"
          strategy="afterInteractive"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.lemonSqueezyAffiliateConfig = { store: "${process.env.NEXT_PUBLIC_LEMONSQUEEZY_STORE_SLUG || ""}" };`,
          }}
        />
        <Script
          src="https://lmsqueezy.com/affiliate.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
