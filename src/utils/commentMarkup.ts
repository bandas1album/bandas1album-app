/**
 * Formatação dos comentários: um pedacinho de Markdown, lido para uma estrutura
 * que o React desenha. Nada vira HTML, então o texto de ninguém executa código.
 */
export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'bold' | 'italic' | 'strike'; children: InlineNode[] }
  | { type: 'link'; href: string; children: InlineNode[] }

export type BlockNode =
  | { type: 'paragraph'; lines: InlineNode[][] }
  | { type: 'quote'; lines: InlineNode[][] }
  | { type: 'list'; items: InlineNode[][] }

const INLINE =
  /\*\*(?=\S)([^\n]*?\S)\*\*(?!\*)|~~(?=\S)([^\n]*?\S)~~|\*(?=[^\s*])([^*\n]*?[^\s*])\*|\[([^\][\n]+)\]\((https?:\/\/[^\s()]+)\)|(https?:\/\/[^\s<>"]+)/

/** Pontuação colada no fim de um endereço não faz parte dele. */
const TRAILING = /[.,;:!?)\]'*~]+$/

export function parseInline(text: string, insideLink = false): InlineNode[] {
  const nodes: InlineNode[] = []
  let rest = text

  const pushText = (value: string) => {
    if (!value) return
    const last = nodes[nodes.length - 1]
    if (last?.type === 'text') last.text += value
    else nodes.push({ type: 'text', text: value })
  }

  while (rest) {
    const match = INLINE.exec(rest)
    if (!match) {
      pushText(rest)
      break
    }

    const [raw, bold, strike, italic, label, href, url] = match
    pushText(rest.slice(0, match.index))
    let consumed = raw.length

    if (bold != null) {
      nodes.push({ type: 'bold', children: parseInline(bold, insideLink) })
    } else if (strike != null) {
      nodes.push({ type: 'strike', children: parseInline(strike, insideLink) })
    } else if (italic != null) {
      nodes.push({ type: 'italic', children: parseInline(italic, insideLink) })
    } else if (insideLink) {
      pushText(raw)
    } else if (href) {
      nodes.push({ type: 'link', href, children: parseInline(label, true) })
    } else {
      const clean = url.replace(TRAILING, '')
      consumed = clean.length
      nodes.push({
        type: 'link',
        href: clean,
        children: [{ type: 'text', text: clean }]
      })
    }

    rest = rest.slice(match.index + consumed)
  }

  return nodes
}

const lineKind = (line: string): BlockNode['type'] =>
  /^>/.test(line) ? 'quote' : /^[-*] /.test(line) ? 'list' : 'paragraph'

export function parseComment(text: string): BlockNode[] {
  const blocks: BlockNode[] = []
  let previous: BlockNode['type'] | null = null

  for (const line of text.split('\n')) {
    if (!line.trim()) {
      previous = null
      continue
    }

    const kind = lineKind(line)
    const content = parseInline(
      kind === 'quote'
        ? line.replace(/^>\s?/, '')
        : kind === 'list'
        ? line.slice(2)
        : line
    )
    const last = blocks[blocks.length - 1]

    if (last && previous === kind) {
      if (last.type === 'list') last.items.push(content)
      else last.lines.push(content)
    } else if (kind === 'list') {
      blocks.push({ type: 'list', items: [content] })
    } else {
      blocks.push({ type: kind, lines: [content] })
    }
    previous = kind
  }

  return blocks
}

export type CommentFormat =
  | 'bold'
  | 'italic'
  | 'strike'
  | 'quote'
  | 'list'
  | 'link'

const WRAPPERS = { bold: '**', italic: '*', strike: '~~' } as const

type Selection = { value: string; start: number; end: number }

/** Aplica um botão da barra ao trecho selecionado. */
export function applyFormat(
  { value, start, end }: Selection,
  format: CommentFormat
): Selection {
  const selected = value.slice(start, end)

  if (format === 'quote' || format === 'list') {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const prefix = format === 'quote' ? '> ' : '- '
    const block = value
      .slice(lineStart, end)
      .split('\n')
      .map((line) => prefix + line)
      .join('\n')
    const caret = lineStart + block.length
    return {
      value: value.slice(0, lineStart) + block + value.slice(end),
      start: caret,
      end: caret
    }
  }

  if (format === 'link') {
    const isUrl = /^https?:\/\/\S+$/.test(selected)
    const label = isUrl ? '' : selected
    const href = isUrl ? selected : 'https://'
    const next = `[${label}](${href})`
    // O cursor fica na parte que falta preencher.
    const from = label ? start + label.length + 3 : start + 1
    return {
      value: value.slice(0, start) + next + value.slice(end),
      start: from,
      end: label ? from + href.length : from
    }
  }

  const mark = WRAPPERS[format]
  return {
    value: value.slice(0, start) + mark + selected + mark + value.slice(end),
    start: start + mark.length,
    end: end + mark.length
  }
}
