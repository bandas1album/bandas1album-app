import {
  buildChapters,
  findChapter,
  matchesTrackDuration,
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

  it('não divide quando a soma não bate ou falta duração', () => {
    expect(buildChapters(tracks, 1800)).toEqual([])
    expect(
      buildChapters([...tracks, { name: 'Quatro', duration: '' }], 1200)
    ).toEqual([])
    expect(buildChapters(tracks, 0)).toEqual([])
    expect(findChapter([], 10)).toBe(-1)
  })

  it('confere o vídeo da playlist com a faixa da mesma posição', () => {
    expect(matchesTrackDuration(tracks, 1, 603)).toBe(true)
    expect(matchesTrackDuration(tracks, 1, 620)).toBe(false)
    expect(matchesTrackDuration(tracks, 9, 300)).toBe(false)
    expect(matchesTrackDuration([{ duration: '' }], 0, 0)).toBe(false)
  })
})
