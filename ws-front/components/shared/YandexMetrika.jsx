import Script from "next/script"
import MetrikaEvents from "@/components/shared/metrika-events"

const YandexMetrika = () => {
  return (
    <>
      {/* the official counter code from whalestore-metrika (YandexMetrika.tsx / metrika-snippet.html): tag.js is inserted at once, ym(…, 'init') follows */}
      <Script id="yandex-metrika" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          (function(m,e,t,r,i,k,a){
            m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();
            for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
          })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=106495983', 'ym');

          ym(106495983, 'init', {
            ssr: true,
            webvisor: true,
            clickmap: true,
            ecommerce: "dataLayer",
            referrer: document.referrer,
            url: location.href,
            accurateTrackBounce: true,
            trackLinks: true
          });
        `}
      </Script>

      <MetrikaEvents />

      <noscript>
        <div>
          <img
            src="https://mc.yandex.ru/watch/106495983"
            style={{ position: "absolute", left: "-9999px" }}
            alt=""
          />
        </div>
      </noscript>
    </>
  )
}

export default YandexMetrika