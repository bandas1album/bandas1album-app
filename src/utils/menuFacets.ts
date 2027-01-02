import type { MenuFacet } from '@/api/Menu/GetMenuFacet'

export type Decade = {
  start: number
  label: string
  count: number
  years: MenuFacet[]
}

/** Mais álbuns primeiro; empate em ordem alfabética. */
export function sortByCount(items: MenuFacet[]): MenuFacet[] {
  return [...items].sort(
    (a, b) => b.count - a.count || a.title.localeCompare(b.title, 'pt-BR')
  )
}

/** "Anos 70" até 1999; "Anos 2000" em diante. */
export function decadeLabel(start: number): string {
  return `Anos ${start < 2000 ? String(start).slice(2) : start}`
}

export function groupByDecade(years: MenuFacet[]): Decade[] {
  const decades = new Map<number, Decade>()

  for (const item of years) {
    const year = Number(item.slug)
    if (!Number.isInteger(year) || year < 1000) continue

    const start = Math.floor(year / 10) * 10
    const decade = decades.get(start) ?? {
      start,
      label: decadeLabel(start),
      count: 0,
      years: []
    }
    decade.count += item.count
    decade.years.push(item)
    decades.set(start, decade)
  }

  return Array.from(decades.values())
    .sort((a, b) => a.start - b.start)
    .map((decade) => ({
      ...decade,
      years: decade.years.sort((a, b) => Number(a.slug) - Number(b.slug))
    }))
}
