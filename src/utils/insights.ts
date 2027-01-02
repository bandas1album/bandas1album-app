import type { InsightsItem } from '@/api/Insights/GetInsights'

export type TimelineBar = {
  label: string
  title: string
  count: number
  decade?: boolean
  /** Só anos têm página própria; décadas não. */
  href?: string
}

/** Até quantos anos cabem como barras antes de agrupar por década. */
const MAX_YEAR_BARS = 12

/** Barras contínuas, sem pular os anos (ou décadas) que não têm álbum. */
export function buildTimeline(
  years: InsightsItem[],
  decadeLabel: (start: number) => string
): TimelineBar[] {
  const counts = new Map(years.map((item) => [Number(item.slug), item.count]))
  const values = Array.from(counts.keys())
  if (values.length < 2) return []

  const first = Math.min(...values)
  const last = Math.max(...values)
  const bars: TimelineBar[] = []

  if (last - first < MAX_YEAR_BARS) {
    for (let year = first; year <= last; year += 1) {
      const count = counts.get(year) ?? 0
      bars.push({
        label: String(year).slice(2),
        title: String(year),
        count,
        href: count ? `/year/${year}` : undefined
      })
    }
    return bars
  }

  const decadeOf = (year: number) => Math.floor(year / 10) * 10
  for (let start = decadeOf(first); start <= last; start += 10) {
    let count = 0
    counts.forEach((total, year) => {
      if (decadeOf(year) === start) count += total
    })
    const label = start < 2000 ? String(start).slice(2) : String(start)
    bars.push({ label, title: decadeLabel(start), count, decade: true })
  }
  return bars
}

/** Ano com mais álbuns; null se nenhum se destaca. */
export function findPeakYear(years: InsightsItem[]): string | null {
  const top = Math.max(0, ...years.map((item) => item.count))
  const leaders = years.filter((item) => item.count === top)
  return top > 1 && leaders.length === 1 ? leaders[0]?.title ?? null : null
}
