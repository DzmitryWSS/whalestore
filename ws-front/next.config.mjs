/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  experimental: {
    // CSS ships inside the HTML: on some Russian mobile networks the separate /_next/static/*.css requests
    // fail while the page itself loads, which leaves the site unstyled
    inlineCss: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000, // Cache optimized images for 1 full year
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: true,
    // SVG is allowed above: with this policy a script inside an SVG opened directly cannot run
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    contentDispositionType: 'inline',
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '3001',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
      },
      {
        protocol: 'https',
        hostname: 'api.whalestore.ru',
      },
      {
        protocol: 'https',
        hostname: 'localhost',
      },
    ],
  },
  // one repair page: /repair (the old /service answers with a permanent redirect so links and search results carry over)
  async redirects() {
    return [
      // the personal account is gone
      { source: '/account', destination: '/', statusCode: 301 },
      // the public offer is gone: the site is informational (see the note in the footer)
      { source: '/offer', destination: '/', statusCode: 301 },
      { source: '/service', destination: '/repair', statusCode: 301 },
      { source: '/service/:path*', destination: '/repair', statusCode: 301 },
      // the ready-made 20 W adapter is the same product as the one in the shop's catalog (the TZ asks for one card)
      { source: '/product/acc-apple-20w', destination: '/product/adapter-pitaniya-apple-usb-c-20vt', statusCode: 301 },
      // the old site's «О нас» page: the shop's address, hours and contacts now live on /contacts
      { source: '/about', destination: '/contacts', statusCode: 301 },
      { source: '/about/:path*', destination: '/contacts', statusCode: 301 },
      // products that were in the old sitemap and are no longer sold: search engines and old links land on their category
      // (if one of them comes back to the catalog with the same address, delete its line here)
      { source: '/product/iphone-13-pro-bu', destination: '/catalog/bu', statusCode: 301 },
      { source: '/product/iphone-13-mini-128-bu', destination: '/catalog/bu', statusCode: 301 },
      { source: '/product/google-pixel-10-pro-xl', destination: '/catalog/smartfony', statusCode: 301 },
      { source: '/product/google-pixel-10-pro', destination: '/catalog/smartfony', statusCode: 301 },
      { source: '/product/samsung-galaxy-s24-ultra', destination: '/catalog/smartfony', statusCode: 301 },
      { source: '/product/samsung-galaxy-s24', destination: '/catalog/smartfony', statusCode: 301 },
      { source: '/product/macbook-air-13-m4', destination: '/catalog/noutbuki', statusCode: 301 },
      { source: '/product/multistayler-dyson-airwrap-compele-long-hs-05', destination: '/catalog/dyson', statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: '/_next/image(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/api/image-optimize(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
