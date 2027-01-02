import { fullRowsCount } from '@/hooks/useGridColumns'

describe('fullRowsCount', () => {
  it('segura a linha incompleta enquanto há mais páginas', () => {
    expect(fullRowsCount(30, 7, true)).toBe(28)
    expect(fullRowsCount(60, 7, true)).toBe(56)
    expect(fullRowsCount(30, 2, true)).toBe(30)
  })

  it('mostra tudo no fim da lista ou antes de medir', () => {
    expect(fullRowsCount(30, 7, false)).toBe(30)
    expect(fullRowsCount(30, 0, true)).toBe(30)
    expect(fullRowsCount(3, 7, true)).toBe(3)
  })
})
