const BUSY_STATUS = new Set([429, 502, 503, 504])

// O build gera centenas de páginas em paralelo e a API recusa parte das
// consultas (503). Em produção (ISR) tentamos menos, para não estourar o tempo.
const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
const DEFAULT_RETRIES = isBuild ? 6 : 2
const MAX_DELAY_MS = 8000

/** fetch que tenta de novo quando a API está ocupada ou a conexão cai. */
export async function fetchWithRetry(
  url: string,
  retries = DEFAULT_RETRIES,
  baseDelayMs = 500
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const isLast = attempt >= retries
    try {
      const res = await fetch(url)
      if (isLast || !BUSY_STATUS.has(res.status)) return res
    } catch (error) {
      if (isLast) throw error
    }

    // Espera crescente, com variação para as páginas não voltarem todas juntas.
    const delay = Math.min(MAX_DELAY_MS, baseDelayMs * 2 ** attempt)
    await new Promise((resolve) =>
      setTimeout(resolve, delay * (0.5 + Math.random() / 2))
    )
  }
}
