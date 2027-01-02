import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, List } from '@styled-icons/ionicons-solid'
import { useMessages } from '@/i18n'
import { applyFormat, type CommentFormat } from '@/utils/commentMarkup'
import * as S from './styles'

const MAX_LENGTH = 3000

type CommentFormProps = {
  label: string
  autoFocus?: boolean
  onSubmit: (content: string) => Promise<unknown>
  onCancel?: () => void
}

const FORMATS: { format: CommentFormat; icon: React.ReactNode }[] = [
  { format: 'bold', icon: <strong>B</strong> },
  { format: 'italic', icon: <em>I</em> },
  { format: 'strike', icon: <s>S</s> },
  { format: 'link', icon: <Link size={16} /> },
  { format: 'quote', icon: <strong>“</strong> },
  { format: 'list', icon: <List size={16} /> }
]

export default function CommentForm({
  label,
  autoFocus,
  onSubmit,
  onCancel
}: CommentFormProps) {
  const t = useMessages().comments
  const id = useId()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const selectionRef = useRef<[number, number] | null>(null)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  // O React reescreve o campo depois do botão: a seleção volta em seguida.
  useLayoutEffect(() => {
    const field = fieldRef.current
    if (!field) return
    field.style.height = 'auto'
    field.style.height = `${field.scrollHeight}px`
    if (selectionRef.current) {
      field.focus()
      field.setSelectionRange(...selectionRef.current)
      selectionRef.current = null
    }
  }, [value])

  const format = (type: CommentFormat) => {
    const field = fieldRef.current
    if (!field) return
    const next = applyFormat(
      { value, start: field.selectionStart, end: field.selectionEnd },
      type
    )
    if (next.value.length > MAX_LENGTH) return
    selectionRef.current = [next.start, next.end]
    setValue(next.value)
  }

  const submit = async () => {
    if (isSending || !value.trim()) return
    setIsSending(true)
    setError('')
    try {
      await onSubmit(value.trim())
      setValue('')
      onCancel?.()
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
    } finally {
      setIsSending(false)
    }
  }

  const shortcut = (event: React.KeyboardEvent) => {
    if (!event.metaKey && !event.ctrlKey) return
    const type = ({ b: 'bold', i: 'italic' } as const)[event.key]
    if (type) {
      event.preventDefault()
      format(type)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      void submit()
    }
  }

  return (
    <S.Form
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <S.Field>
        <S.Toolbar role="toolbar" aria-label={t.formatting}>
          {FORMATS.map(({ format: type, icon }) => (
            <S.ToolButton
              key={type}
              type="button"
              title={t.formats[type]}
              aria-label={t.formats[type]}
              // Mantém a seleção do texto ao tocar no botão.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => format(type)}
            >
              {icon}
            </S.ToolButton>
          ))}
        </S.Toolbar>
        <S.TextArea
          ref={fieldRef}
          id={id}
          rows={3}
          value={value}
          maxLength={MAX_LENGTH}
          aria-label={label}
          placeholder={label}
          aria-describedby={error ? `${id}-error` : undefined}
          autoFocus={autoFocus}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={shortcut}
        />
      </S.Field>
      {error ? (
        <S.Notice id={`${id}-error`} role="alert">
          {error}
        </S.Notice>
      ) : null}
      <S.FormActions>
        {onCancel ? (
          <S.Submit type="button" $quiet onClick={onCancel}>
            {t.cancel}
          </S.Submit>
        ) : null}
        <S.Submit type="submit" disabled={isSending || !value.trim()}>
          {isSending ? t.sending : t.send}
        </S.Submit>
      </S.FormActions>
    </S.Form>
  )
}
