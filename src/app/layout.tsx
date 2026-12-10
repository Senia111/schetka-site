import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";

const unbounded = localFont({
  src: "../../public/fonts/Unbounded.ttf",
  variable: "--font-unbounded",
  weight: "200 900",
  display: "swap",
});

const manrope = localFont({
  src: "../../public/fonts/Manrope.ttf",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

function siteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    return value ? new URL(value).origin : "http://localhost:3000";
  } catch {
    return "http://localhost:3000";
  }
}

const metrikaId = /^\d+$/.test(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID || "")
  ? process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID
  : "";

const title = "Щётка — выездная химчистка мебели";
const description =
  "Выездная химчистка диванов, кресел, стульев, матрасов и пуфиков. Выводим пятна и запахи. Звоните: +7 (911) 448-24-94.";

const hasSiteUrl = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const metadata: Metadata = {
  // Адрес сайта подставляется в разметку только когда задан NEXT_PUBLIC_SITE_URL.
  ...(hasSiteUrl ? { metadataBase: new URL(siteUrl()), alternates: { canonical: "/" } } : {}),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ru_RU",
    ...(hasSiteUrl ? { url: "/" } : {}),
    images: [{ url: "/images/hero.jpg", width: 1536, height: 1024, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#e60000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${unbounded.variable} ${manrope.variable}`}>
      <body className="bg-white text-ink antialiased">
        {children}
        {metrikaId && (
          <Script
            id="yandex-metrika"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${metrikaId},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`,
            }}
          />
        )}
      </body>
    </html>
  );
}
