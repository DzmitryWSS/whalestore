import MetrikaGate from "@/components/shared/metrika-gate";
import { SHOW_SEO_CODES } from "@/lib/seo-codes";
import "./globals.css";
export default function MainLayout({ children }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {SHOW_SEO_CODES && (
          <>
            {/* google / yandex verify */}
            <meta name="google-site-verification" content="WvOkhHt6M9WhlrP5i0lYhLmNSvb7P_hyFI1H7ZSWz1Y" />
            <meta name="yandex-verification" content="36bf403e06934b8d" />
          </>
        )}
        {/* self-hosted fonts (app/fonts.css): one subset file per family */}
        <link rel="preload" href="/fonts/onest.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/grotesk.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {SHOW_SEO_CODES && <MetrikaGate />}
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
