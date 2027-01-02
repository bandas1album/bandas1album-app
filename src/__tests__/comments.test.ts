import type { AlbumComment } from '@/api/Comments/types'
import { applyFormat, parseComment, parseInline } from '@/utils/commentMarkup'
import { buildCommentTree } from '@/utils/commentTree'

const text = (value: string) => ({ type: 'text', text: value })

describe('comment markup', () => {
  it('reads bold, italic, strike and nesting', () => {
    expect(parseInline('a **b *c*** ~~d~~')).toEqual([
      text('a '),
      {
        type: 'bold',
        children: [text('b '), { type: 'italic', children: [text('c')] }]
      },
      text(' '),
      { type: 'strike', children: [text('d')] }
    ])
  })

  it('keeps loose marks and HTML as plain text', () => {
    for (const value of [
      '2 * 3 * 4',
      '<script>alert(1)</script>',
      '** a',
      '<3'
    ])
      expect(parseInline(value)).toEqual([text(value)])
  })

  it('only links to http(s)', () => {
    expect(parseInline('[x](javascript:alert(1))')).toEqual([
      text('[x](javascript:alert(1))')
    ])
    expect(parseInline('[site](https://a.com)')).toEqual([
      { type: 'link', href: 'https://a.com', children: [text('site')] }
    ])
    expect(parseInline('veja https://a.com/b.')).toEqual([
      text('veja '),
      {
        type: 'link',
        href: 'https://a.com/b',
        children: [text('https://a.com/b')]
      },
      text('.')
    ])
  })

  it('splits paragraphs, quotes and lists', () => {
    expect(
      parseComment('> um\n> dois\noi\n\n- a\n- b').map((block) => [
        block.type,
        block.type === 'list' ? block.items.length : block.lines.length
      ])
    ).toEqual([
      ['quote', 2],
      ['paragraph', 1],
      ['list', 2]
    ])
  })

  it('does not hang on hostile input', () => {
    const started = Date.now()
    parseComment('*'.repeat(3000))
    parseComment('**a '.repeat(750))
    parseComment('[a'.repeat(1500))
    parseComment('~~a'.repeat(1000))
    expect(Date.now() - started).toBeLessThan(1000)
  })

  it('formats the selected text', () => {
    expect(
      applyFormat({ value: 'oi mundo', start: 3, end: 8 }, 'bold')
    ).toEqual({ value: 'oi **mundo**', start: 5, end: 10 })
    expect(
      applyFormat({ value: 'a\nb', start: 2, end: 3 }, 'quote').value
    ).toBe('a\n> b')
    expect(applyFormat({ value: 'site', start: 0, end: 4 }, 'link')).toEqual({
      value: '[site](https://)',
      start: 7,
      end: 15
    })
  })
})

describe('comment tree', () => {
  const make = (id: number, changes: Partial<AlbumComment> = {}) =>
    ({
      id,
      parent: 0,
      likes: 0,
      dislikes: 0,
      date: `2027-01-0${id}T00:00:00+00:00`,
      ...changes
    } as AlbumComment)

  it('puts the best rated first and replies in order', () => {
    const tree = buildCommentTree([
      make(5, { parent: 1 }),
      make(4, { parent: 1 }),
      make(3),
      make(2, { dislikes: 1 }),
      make(1, { likes: 2 })
    ])
    expect(tree.map((node) => node.id)).toEqual([1, 3, 2])
    expect(tree[0].replies.map((node) => node.id)).toEqual([4, 5])
  })
})
