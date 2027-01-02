import type { NextApiRequest, NextApiResponse } from 'next'
import { LOCALES, localizedPath } from '@/i18n'

type RevalidateBody = {
  slug?: string
  paths?: string[]
}

/** Espera antes de cada nova tentativa. */
const RETRY_DELAYS_MS = [1000, 4000]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function isAuthorized(req: NextApiRequest): boolean {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) {
    return process.env.NODE_ENV !== 'production'
  }
  return req.headers.authorization === `Bearer ${secret}`
}

function normalizePath(path: string): string | null {
  const trimmed = path.trim()
  if (!trimmed.startsWith('/')) return null
  if (trimmed.includes('://') || trimmed.includes('..')) return null
  return trimmed.replace(/\/{2,}/g, '/')
}

/**
 * On-demand ISR purge. Called from WordPress on album save.
 *
 * POST /api/revalidate
 * Authorization: Bearer <REVALIDATE_SECRET>
 * Body: { "slug": "album-slug", "paths": ["/"] }
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' })
  }

  const body = (
    typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  ) as RevalidateBody | undefined

  const paths = new Set<string>()

  const slug =
    typeof body?.slug === 'string'
      ? body.slug.trim().replace(/^\/+|\/+$/g, '')
      : ''
  if (slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
    paths.add(`/album/${slug}`)
  }

  const extraPaths = body?.paths
  if (Array.isArray(extraPaths)) {
    for (const path of extraPaths) {
      if (typeof path !== 'string') continue
      const normalized = normalizePath(path)
      if (normalized) paths.add(normalized)
    }
  }

  if (paths.size === 0) {
    return res.status(400).json({
      ok: false,
      error: 'Provide a valid slug and/or paths[]'
    })
  }

  const revalidated: string[] = []
  let failed: { path: string; error: string }[] = []
  // O WordPress manda o caminho sem idioma: vale para todas as versões.
  let pending = Array.from(paths).flatMap((path) =>
    LOCALES.map((locale) => localizedPath(path, locale))
  )

  // Quem falha volta para o fim da fila: o WordPress não lê esta resposta, então
  // sem nova tentativa a página ficaria antiga até o ISR expirar.
  for (let attempt = 0; pending.length > 0; attempt++) {
    failed = []
    // Uma página por vez, com todos os idiomas dela juntos: cabe no tempo
    // limite da função sem sobrecarregar o WordPress.
    for (let i = 0; i < pending.length; i += LOCALES.length) {
      const batch = pending.slice(i, i + LOCALES.length)
      const results = await Promise.allSettled(
        batch.map((path) => res.revalidate(path))
      )
      results.forEach((result, index) => {
        const path = batch[index]
        if (result.status === 'fulfilled') {
          revalidated.push(path)
          return
        }
        const { reason } = result
        const error =
          reason instanceof Error ? reason.message : 'Revalidate failed'
        failed.push({ path, error })
        console.error(`[revalidate] tentativa ${attempt + 1}: ${path}`, error)
      })
    }

    pending = failed.map(({ path }) => path)
    if (attempt >= RETRY_DELAYS_MS.length) break
    if (pending.length > 0) await sleep(RETRY_DELAYS_MS[attempt])
  }

  if (revalidated.length === 0) {
    return res.status(500).json({ ok: false, revalidated, failed })
  }

  return res.status(200).json({
    ok: true,
    revalidated,
    failed: failed.length ? failed : undefined
  })
}
