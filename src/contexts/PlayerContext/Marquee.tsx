import { useEffect, useRef, useState } from 'react'
import * as S from './styles'

/** Ritmo do letreiro, em px por segundo. */
const SPEED = 32

/** Texto em uma linha só, que rola sozinho quando não cabe. */
export function Marquee({ children }: { children: string }) {
  const boxRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  /** Largura do texto quando ele não cabe; 0 quando cabe. */
  const [overflowWidth, setOverflowWidth] = useState(0)

  useEffect(() => {
    const box = boxRef.current
    const text = textRef.current
    if (!box || !text || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      const width = text.offsetWidth
      setOverflowWidth(width > box.clientWidth ? width : 0)
    })
    observer.observe(box)
    observer.observe(text)
    return () => observer.disconnect()
  }, [])

  return (
    <S.Marquee
      ref={boxRef}
      data-rolling={overflowWidth > 0 || undefined}
      style={
        {
          '--marquee-duration': `${overflowWidth / SPEED}s`
        } as React.CSSProperties
      }
    >
      <span>
        <span ref={textRef}>{children}</span>
        {overflowWidth ? <span aria-hidden="true">{children}</span> : null}
      </span>
    </S.Marquee>
  )
}
