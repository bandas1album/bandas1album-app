import type { NextApiRequest, NextApiResponse } from 'next'
import { Readable } from 'stream'
import { SitemapStream, streamToPromise } from 'sitemap'
import { collectSitemapPaths } from '@/lib/seo/serverAlbum'
import { LOCALES, localizedPath } from '@/i18n'
import { languageAlternates } from '@/lib/seo/alternates'
import { SITE_URL } from '@/lib/seo/site'

// Cache na CDN: 1h fresco e, depois disso, a cópia anterior é servida enquanto
// outra é gerada, ou se a API do WordPress falhar.
const CACHE_CONTROL =
  's-maxage=3600, stale-while-revalidate=31532400, stale-if-error=31532400'

/**
 * Servido em /sitemap.xml (rewrite no next.config). Fica em pages/api porque
 * qualquer rota em src/app faz o Next 16 trocar o 404 do site pelo dele.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end()
  }

  try {
    const paths = await collectSitemapPaths()
    const stream = new SitemapStream({ hostname: SITE_URL })
    const rows = paths.flatMap((p) => {
      const links = languageAlternates(p.url).map(({ hrefLang, href }) => ({
        lang: hrefLang,
        url: href
      }))
      return LOCALES.map((locale) => ({
        url: localizedPath(p.url, locale),
        changefreq: p.changefreq,
        priority: p.priority,
        links,
        ...(p.lastmod ? { lastmod: p.lastmod } : {})
      }))
    })

    const xml = await streamToPromise(Readable.from(rows).pipe(stream))

    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', CACHE_CONTROL)
    return res.status(200).send(xml.toString())
  } catch (e) {
    console.error('[sitemap]', e)
    return res.status(500).end()
  }
}
