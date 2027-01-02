import withSerwistInit from '@serwist/next'

const isProd = process.env.NODE_ENV === 'production'

const withSerwist = withSerwistInit({
  swSrc: 'src/sw.ts',
  swDest: 'public/sw.js',
  disable: !isProd
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Impede o `next dev` de criar um AGENTS.md na raiz do projeto.
  agentRules: false,
  // Inglês sem prefixo; os outros em /pt e /es. Mesma lista de src/i18n/locales.ts.
  i18n: {
    locales: ['en', 'pt', 'es'],
    defaultLocale: 'en',
    localeDetection: false
  },
  compiler: {
    styledComponents: true
  },
  experimental: {
    // O Next 15+ gera 8 páginas por vez em cada worker (o 14 gerava 1). Com
    // centenas de páginas, isso sobrecarrega o WordPress e o build cai com 500.
    staticGenerationMaxConcurrency: 1,
    staticGenerationRetryCount: 3,
    agentUpgrade: false
  },
  async redirects() {
    return [
      // Páginas que só existiam em português.
      {
        source: '/en/sobre/privacidade',
        destination: '/pt/about/privacy',
        permanent: true,
        locale: false
      },
      {
        source: '/en/conta/favoritos',
        destination: '/pt/account/favorites',
        permanent: true,
        locale: false
      },
      {
        source: '/en/conta/ouvidos',
        destination: '/pt/account/listened',
        permanent: true,
        locale: false
      },
      {
        source: '/genero/:slug',
        destination: '/genre/:slug',
        permanent: true
      },
      {
        // Old album URLs were /{slug}. Only redirect album-like slugs so static
        // files (sitemap.xml, robots.txt, sw.js, etc.) are not caught.
        source:
          '/:slug((?!changelog|album|genre|country|year|genero|api|_next|favicon|undefined|sitemap)[a-zA-Z0-9][a-zA-Z0-9_-]*)',
        destination: '/album/:slug',
        permanent: true
      }
    ]
  },
  async rewrites() {
    return [
      {
        source: '/favicon.ico',
        destination: '/favicon/favicon.ico'
      },
      {
        source: '/sitemap.xml',
        destination: '/api/sitemap'
      }
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      }
    ]
  },
  images: {
    // Capas já vêm redimensionadas do WP (thumbnail/large). Evita
    // Image Optimization da Vercel (limite free: 5k transformations/mês).
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'api.bandas1album.com.br' },
      { protocol: 'https', hostname: 'secure.gravatar.com' },
      { protocol: 'http', hostname: 'bandas1album-api.test' }
    ]
  }
}

export default withSerwist(nextConfig)
