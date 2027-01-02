import { buildTimeline, findPeakYear } from '@/utils/insights'

const years = (...items: [number, number][]) =>
  items.map(([year, count]) => ({
    title: String(year),
    slug: String(year),
    count
  }))

describe('painel da navbar', () => {
  it('mostra anos quando o período é curto, sem pular os vazios', () => {
    expect(
      buildTimeline(years([1974, 2], [1976, 1]), String).map((bar) => [
        bar.label,
        bar.count,
        bar.href
      ])
    ).toEqual([
      ['74', 2, '/year/1974'],
      ['75', 0, undefined],
      ['76', 1, '/year/1976']
    ])
  })

  it('agrupa por década quando o período é longo', () => {
    expect(
      buildTimeline(
        years([1969, 1], [1971, 4], [1979, 1], [2001, 2]),
        String
      ).map((bar) => [bar.label, bar.count])
    ).toEqual([
      ['60', 1],
      ['70', 5],
      ['80', 0],
      ['90', 0],
      ['2000', 2]
    ])
  })

  it('não desenha um período de um ano só', () => {
    expect(buildTimeline(years([1971, 3]), String)).toEqual([])
    expect(buildTimeline([], String)).toEqual([])
  })

  it('só aponta o auge quando há um ano na frente', () => {
    expect(findPeakYear(years([1970, 3], [1971, 5]))).toBe('1971')
    expect(findPeakYear(years([1970, 5], [1971, 5]))).toBeNull()
    expect(findPeakYear(years([1970, 1]))).toBeNull()
    expect(findPeakYear([])).toBeNull()
  })
})
