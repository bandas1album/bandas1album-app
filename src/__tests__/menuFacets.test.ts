import { getMessages } from '@/i18n'
import { groupByDecade, sortByCount } from '@/utils/menuFacets'

const item = (title: string, count: number) => ({ title, slug: title, count })

describe('menuFacets', () => {
  it('agrupa os anos por década, em ordem, somando os álbuns', () => {
    const decades = groupByDecade(
      [item('1971', 45), item('2002', 2), item('1969', 39), item('1970', 57)],
      getMessages('pt').common.decade
    )

    expect(decades.map((d) => [d.label, d.count])).toEqual([
      ['Anos 60', 39],
      ['Anos 70', 102],
      ['Anos 2000', 2]
    ])
    expect(decades[1].years.map((y) => y.slug)).toEqual(['1970', '1971'])
  })

  it('ignora anos inválidos', () => {
    expect(groupByDecade([item('', 13), item('abc', 1)], String)).toEqual([])
  })

  it('ordena por quantidade e desempata pelo nome', () => {
    expect(
      sortByCount(
        [item('Soul', 7), item('Rock', 60), item('Blues', 7)],
        'en'
      ).map((i) => i.title)
    ).toEqual(['Rock', 'Blues', 'Soul'])
  })
})
