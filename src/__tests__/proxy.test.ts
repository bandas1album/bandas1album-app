/** @jest-environment node */
import { NextRequest } from 'next/server'
import { HOME_VARIANTS } from '@/lib/homeShuffle'
import { proxy } from '@/proxy'

const nextConfig = {
  i18n: { locales: ['en', 'pt', 'es'], defaultLocale: 'en' }
}
const rewriteOf = (path: string) =>
  proxy(
    new NextRequest(`https://site.test${path}`, { nextConfig })
  ).headers.get('x-middleware-rewrite')

describe('proxy da home', () => {
  it.each(['/', '/pt', '/es'])('entrega uma versão da home em %s', (path) => {
    const [, variant] = rewriteOf(path)?.match(/\/shuffle\/(\d+)$/) ?? []
    expect(Number(variant)).toBeLessThan(HOME_VARIANTS)
  })

  it.each(['/fuzzy-duck', '/pt/album/grace'])('não toca em %s', (path) => {
    expect(rewriteOf(path)).toBeNull()
  })
})
