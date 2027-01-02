import { fireEvent, render, screen } from '@testing-library/react'
import { useSwipe } from '@/contexts/PlayerContext/useSwipe'

const onLeft = jest.fn()
const onRight = jest.fn()
const onClick = jest.fn()

function Box() {
  const { handlers } = useSwipe({ onLeft, onRight })
  return (
    <div {...handlers}>
      <button onClick={onClick}>faixa</button>
    </div>
  )
}

const swipe = (x: number, y = 0) => {
  const target = screen.getByText('faixa')
  fireEvent.touchStart(target, { touches: [{ clientX: 100, clientY: 100 }] })
  const end = { clientX: 100 + x, clientY: 100 + y }
  fireEvent.touchMove(target, { touches: [end] })
  fireEvent.touchEnd(target, { touches: [], changedTouches: [end] })
  fireEvent.click(target)
}

describe('useSwipe', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    render(<Box />)
  })

  it('volta para a esquerda e avança para a direita, sem clicar', () => {
    swipe(-80)
    expect(onLeft).toHaveBeenCalledTimes(1)
    swipe(80)
    expect(onRight).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('toque e rolagem vertical não trocam de faixa', () => {
    swipe(3)
    swipe(60, 120)
    expect(onLeft).not.toHaveBeenCalled()
    expect(onRight).not.toHaveBeenCalled()
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})
