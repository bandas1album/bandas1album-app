import { RefObject, useEffect, useState } from 'react'

/** Colunas que a grade tem na largura atual; 0 enquanto não foi medida. */
export function useGridColumns(gridRef: RefObject<Element | null>): number {
  const [columns, setColumns] = useState(0)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const observer = new ResizeObserver(() => {
      const tracks = getComputedStyle(grid).gridTemplateColumns
      setColumns(tracks.split(' ').filter((size) => size !== '0px').length)
    })
    observer.observe(grid)
    return () => observer.disconnect()
  }, [gridRef])

  return columns
}

/** Quantos itens mostrar: com mais páginas por vir, só linhas completas. */
export function fullRowsCount(
  total: number,
  columns: number,
  hasMore: boolean
): number {
  if (!hasMore || columns < 1 || total < columns) return total
  return total - (total % columns)
}
