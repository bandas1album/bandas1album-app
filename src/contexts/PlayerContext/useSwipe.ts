import { useRef, useState } from 'react'

/** Deslocamento mínimo, em px, para o gesto valer. */
const THRESHOLD = 48
/** Até aqui é só um toque tremido. */
const SLOP = 10

type SwipeHandlers = { onLeft: () => void; onRight: () => void }

/** Gesto horizontal com o dedo; `offset` acompanha o dedo enquanto ele arrasta. */
export function useSwipe({ onLeft, onRight }: SwipeHandlers) {
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const movedRef = useRef(false)
  const [offset, setOffset] = useState(0)

  const reset = () => {
    startRef.current = null
    setOffset(0)
  }

  return {
    offset,
    handlers: {
      onTouchStart: (event: React.TouchEvent) => {
        movedRef.current = false
        const [touch] = Array.from(event.touches)
        startRef.current =
          event.touches.length === 1
            ? { x: touch.clientX, y: touch.clientY }
            : null
      },
      onTouchMove: (event: React.TouchEvent) => {
        const start = startRef.current
        if (!start) return
        const x = event.touches[0].clientX - start.x
        const y = event.touches[0].clientY - start.y
        if (!movedRef.current && Math.abs(x) <= Math.max(SLOP, Math.abs(y))) {
          return
        }
        movedRef.current = true
        setOffset(Math.max(-THRESHOLD, Math.min(THRESHOLD, x)))
      },
      onTouchEnd: (event: React.TouchEvent) => {
        const start = startRef.current
        reset()
        if (!start || !movedRef.current) return
        const x = event.changedTouches[0].clientX - start.x
        if (x <= -THRESHOLD) onLeft()
        else if (x >= THRESHOLD) onRight()
      },
      onTouchCancel: reset,
      // Arrastar sobre o nome do álbum não pode abrir a página dele.
      onClickCapture: (event: React.MouseEvent) => {
        if (!movedRef.current) return
        movedRef.current = false
        event.preventDefault()
        event.stopPropagation()
      }
    }
  }
}
