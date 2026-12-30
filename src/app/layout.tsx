import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Playfair_Display, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { getSiteSettings } from "@/lib/data-service";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090807",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = settings.site_url || "https://hatdecamera.vn";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.default_seo_title,
      template: `%s | ${settings.shop_name}`,
    },
    description: settings.default_seo_description,
    keywords: settings.default_seo_keywords,
    authors: [{ name: settings.shop_name }],
    creator: settings.shop_name,
    publisher: settings.shop_name,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: siteUrl,
      siteName: settings.shop_name,
      title: settings.default_seo_title,
      description: settings.default_seo_description,
      images: [
        {
          url: settings.default_og_image || "/images/hero-showcase.jpg",
          width: 1200,
          height: 630,
          alt: settings.shop_name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.default_seo_title,
      description: settings.default_seo_description,
      images: [settings.default_og_image || "/images/hero-showcase.jpg"],
    },
    verification: settings.gsc_verification_code
      ? { google: settings.gsc_verification_code }
      : undefined,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${playfair.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-obsidian text-cream antialiased selection:bg-chestnut/30">
        {children}

        {settings.ga4_measurement_id ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${settings.ga4_measurement_id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${settings.ga4_measurement_id}');
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
