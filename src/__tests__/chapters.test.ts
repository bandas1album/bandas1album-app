import {
  buildChapters,
  findChapter,
  hasDurations,
  parseDuration
} from '@/utils/chapters'

const tracks = [
  { name: 'Um', duration: '5:00' },
  { name: 'Dois', duration: '10:00' },
  { name: 'Três', duration: '5:00' }
]

describe('faixas pela minutagem', () => {
  it('lê durações', () => {
    expect(parseDuration('3:45')).toBe(225)
    expect(parseDuration('1:02:03')).toBe(3723)
    expect(parseDuration('')).toBeNull()
    expect(parseDuration('3m')).toBeNull()
  })

  it('divide o vídeo e distribui a diferença', () => {
    const chapters = buildChapters(tracks, 1212)
    expect(chapters.map((c) => [c.name, Math.round(c.start)])).toEqual([
      ['Um', 0],
      ['Dois', 303],
      ['Três', 909]
    ])
    expect(Math.round(chapters[2]?.end ?? 0)).toBe(1212)
    expect(findChapter(chapters, 0)).toBe(0)
    expect(findChapter(chapters, 302)).toBe(0)
    expect(findChapter(chapters, 304)).toBe(1)
    expect(findChapter(chapters, 5000)).toBe(2)
  })

  it('divide mesmo quando a soma não bate', () => {
    const starts = (seconds: number, list = tracks) =>
      buildChapters(list, seconds).map((c) => Math.round(c.start))
    // Vídeo maior: bônus no fim. Vídeo menor: tudo cabe nele.
    expect(starts(1800)).toEqual([0, 300, 900])
    expect(buildChapters(tracks, 1800)[2]?.end).toBe(1800)
    expect(starts(600)).toEqual([0, 150, 450])
    // Sem duração, a faixa fica com o que sobra.
    expect(starts(1400, [{ name: 'Zero', duration: '' }, ...tracks])).toEqual([
      0, 200, 500, 1100
    ])
  })

  it('não divide sem minutagem nenhuma', () => {
    expect(hasDurations(tracks)).toBe(true)
    expect(hasDurations([{ duration: '' }])).toBe(false)
    expect(buildChapters([{ name: 'Um', duration: '' }], 1200)).toEqual([])
    expect(buildChapters(tracks, 0)).toEqual([])
    expect(findChapter([], 10)).toBe(-1)
  })
})
