import type { DefaultSeoProps } from 'next-seo'
import { DEFAULT_LOCALE, getMessages, type Locale } from '@/i18n'
import { SITE_URL } from './site'

export function buildDefaultSeo(locale: Locale): DefaultSeoProps {
  const t = getMessages(locale)

  return {
    defaultTitle: t.siteName,
    description: t.seo.siteDescription,
    additionalMetaTags: [{ name: 'author', content: t.siteName }],
    additionalLinkTags: [
      { rel: 'icon', href: '/favicon/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon/favicon.svg', type: 'image/svg+xml' },
      {
        rel: 'apple-touch-icon',
        href: '/favicon/apple-touch-icon.png',
        sizes: '180x180'
      },
      {
        rel: 'manifest',
        href:
          locale === DEFAULT_LOCALE
            ? '/manifest.json'
            : `/manifest.${locale}.json`
      }
    ],
    openGraph: {
      type: 'website',
      locale: t.ogLocale,
      url: SITE_URL,
      siteName: t.siteName,
      images: [
        {
          url: `${SITE_URL}/cover.png`,
          width: 1280,
          height: 720,
          alt: t.siteName
        }
      ]
    },
    twitter: {
      handle: '@bandas1album',
      site: '@bandas1album',
      cardType: 'summary_large_image'
    }
  }
}
