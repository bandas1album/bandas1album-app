import { useSyncExternalStore } from 'react'

export type Consent = 'accepted' | 'rejected' | null

const STORAGE_KEY = '@bandas1album/consent'
const listeners = new Set<() => void>()
/** Vale para a visita quando o navegador bloqueia o localStorage. */
let memory: Consent = null

function read(): Consent {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'accepted' || value === 'rejected' ? value : memory
  } catch {
    return memory
  }
}

function clearAnalyticsCookies() {
  const parts = window.location.hostname.split('.')
  const domains = parts.map((_, i) => parts.slice(i).join('.'))

  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim()
    if (!/^_ga(_|$)/.test(name)) return
    document.cookie = `${name}=; Max-Age=0; path=/`
    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`
    })
  })
}

export function setConsent(next: Consent) {
  const previous = read()
  memory = next
  try {
    if (next) localStorage.setItem(STORAGE_KEY, next)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* segue só em memória */
  }

  if (previous === 'accepted' && next !== 'accepted') {
    clearAnalyticsCookies()
    // O script do Analytics já está na página: só recarregar o remove.
    window.location.reload()
    return
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** `undefined` no servidor e na hidratação, antes de ler a escolha salva. */
export function useConsent(): Consent | undefined {
  return useSyncExternalStore<Consent | undefined>(
    subscribe,
    read,
    () => undefined
  )
}
