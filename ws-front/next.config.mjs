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
