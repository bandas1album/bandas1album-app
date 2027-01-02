import { Fragment } from 'react'
import { parseComment, type InlineNode } from '@/utils/commentMarkup'
import * as S from './styles'

const TAGS = { bold: 'strong', italic: 'em', strike: 's' } as const

const Inline = ({ nodes }: { nodes: InlineNode[] }) => (
  <>
    {nodes.map((node, index) => {
      if (node.type === 'text')
        return <Fragment key={index}>{node.text}</Fragment>
      const children = <Inline nodes={node.children} />
      if (node.type === 'link') {
        return (
          <a
            key={index}
            href={node.href}
            target="_blank"
            rel="nofollow ugc noopener noreferrer"
          >
            {children}
          </a>
        )
      }
      const Tag = TAGS[node.type]
      return <Tag key={index}>{children}</Tag>
    })}
  </>
)

const Lines = ({ lines }: { lines: InlineNode[][] }) => (
  <>
    {lines.map((nodes, index) => (
      <Fragment key={index}>
        {index > 0 ? <br /> : null}
        <Inline nodes={nodes} />
      </Fragment>
    ))}
  </>
)

export default function CommentBody({ content }: { content: string }) {
  return (
    <S.Body>
      {parseComment(content).map((block, index) => {
        if (block.type === 'list') {
          return (
            <ul key={index}>
              {block.items.map((item, position) => (
                <li key={position}>
                  <Inline nodes={item} />
                </li>
              ))}
            </ul>
          )
        }
        const Tag = block.type === 'quote' ? 'blockquote' : 'p'
        return (
          <Tag key={index}>
            <Lines lines={block.lines} />
          </Tag>
        )
      })}
    </S.Body>
  )
}
