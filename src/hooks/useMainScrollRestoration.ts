import { RefObject, useEffect } from 'react'
import { useRouter } from 'next/router'

const historyKey = () =>
  (window.history.state as { key?: string } | null)?.key ??
  window.location.pathname

/**
 * A rolagem do site acontece no <main>, não na janela, então nem o navegador
 * nem o Next guardam a posição. Página nova abre no topo; voltar/avançar
 * devolve a posição em que a pessoa estava.
 */
export function useMainScrollRestoration(
  mainRef: RefObject<HTMLElement | null>
) {
  const router = useRouter()

  useEffect(() => {
    const positions = new Map<string, number>()
    let currentKey = historyKey()
    let popRequested = false
    let isPop = false

    const scrollMain = (top: number) => {
      if (mainRef.current) mainRef.current.scrollTop = top
    }

    router.beforePopState(() => {
      popRequested = true
      return true
    })

    const onStart = () => {
      isPop = popRequested
      popRequested = false
      if (mainRef.current) {
        positions.set(currentKey, mainRef.current.scrollTop)
      }
    }

    const onComplete = (url: string, { shallow }: { shallow: boolean }) => {
      currentKey = historyKey()
      if (shallow || (!isPop && url.includes('#'))) return

      const top = isPop ? positions.get(currentKey) ?? 0 : 0
      scrollMain(top)
      requestAnimationFrame(() => scrollMain(top))
    }

    router.events.on('routeChangeStart', onStart)
    router.events.on('routeChangeComplete', onComplete)

    return () => {
      router.beforePopState(() => true)
      router.events.off('routeChangeStart', onStart)
      router.events.off('routeChangeComplete', onComplete)
    }
    // O router do Next é estável; refazer isto apagaria as posições salvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
