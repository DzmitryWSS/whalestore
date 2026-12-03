import MetrikaGate from "@/components/shared/metrika-gate";
import Ga4Gate from "@/components/shared/ga4-gate";
import { SHOW_SEO_CODES } from "@/lib/seo-codes";
import { getSeoSettings } from "@/lib/seo-server";
import { validCodes } from "@/lib/seo";
import "./globals.css";
export default async function MainLayout({ children }) {
  // codes added in the admin («SEO» → «Счётчики»); only ones in the right format get through validCodes()
  const codes = SHOW_SEO_CODES ? validCodes((await getSeoSettings()).codes) : {}
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {SHOW_SEO_CODES && (
          <>
            {/* google / yandex verify */}
            <meta name="google-site-verification" content="WvOkhHt6M9WhlrP5i0lYhLmNSvb7P_hyFI1H7ZSWz1Y" />
            <meta name="yandex-verification" content="36bf403e06934b8d" />
            {codes.google && <meta name="google-site-verification" content={codes.google} />}
            {codes.yandex && codes.yandex !== "36bf403e06934b8d" && <meta name="yandex-verification" content={codes.yandex} />}
            {codes.bing && <meta name="msvalidate.01" content={codes.bing} />}
          </>
        )}
        {/* self-hosted fonts (app/fonts.css): one subset file per family */}
        <link rel="preload" href="/fonts/onest.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/grotesk.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {SHOW_SEO_CODES && <MetrikaGate />}
        {SHOW_SEO_CODES && codes.ga4 && <Ga4Gate id={codes.ga4} />}
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
