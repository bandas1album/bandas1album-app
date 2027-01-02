import styled from 'styled-components'
import { Button } from '@/styles/resets'

export const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 800px;
  padding: 48px 32px 32px;
`

export const Title = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 18px;
  font-weight: 600;

  span {
    font-size: 0.875rem;
    font-weight: 400;
    opacity: 0.7;
  }
`

export const SignIn = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.2);

  p {
    flex: 1 1 240px;
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  div {
    flex: 0 1 200px;
  }

  button {
    border: 1px solid var(--color-light);
  }
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const Field = styled.div`
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.2);

  &:focus-within {
    outline: 2px solid var(--color-light);
  }
`

export const Toolbar = styled.div`
  display: flex;
  gap: 4px;
  padding: 8px 8px 0;
`

export const ToolButton = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  font-size: 0.875rem;
  color: var(--color-light);

  &:hover {
    background-color: rgba(255, 255, 255, 0.15);
  }
`

export const TextArea = styled.textarea`
  display: block;
  width: 100%;
  max-height: 400px;
  padding: 12px 16px 16px;
  border: 0;
  outline: 0;
  resize: none;
  font: inherit;
  line-height: 1.5;
  color: var(--color-light);
  background-color: transparent;

  &::placeholder {
    color: var(--color-light);
    opacity: 0.7;
  }
`

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`

export const Submit = styled(Button)<{ $quiet?: boolean }>`
  height: 40px;
  padding: 0 20px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ $quiet }) =>
    $quiet ? 'var(--color-light)' : 'var(--color-primary-500)'};
  background-color: ${({ $quiet }) =>
    $quiet ? 'transparent' : 'var(--color-light)'};

  &:disabled {
    opacity: 0.5;
  }
`

export const Notice = styled.p`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
  opacity: 0.8;
`

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
`

export const Item = styled.li`
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
`

export const Replies = styled(List)<{ $indent: boolean }>`
  gap: 16px;
  ${({ $indent }) =>
    $indent
      ? 'padding-left: 16px; border-left: 1px solid rgba(255, 255, 255, 0.2);'
      : ''}

  @media (min-width: 768px) {
    margin-left: ${({ $indent }) => ($indent ? '16px' : 0)};
  }
`

export const Comment = styled.article`
  display: flex;
  gap: 12px;
`

export const Avatar = styled.div`
  flex: none;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.2);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`

export const Content = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`

export const Meta = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.875rem;

  strong {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  time {
    font-size: 0.75rem;
    opacity: 0.7;
  }
`

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.9375rem;
  line-height: 1.5;
  overflow-wrap: anywhere;

  p,
  ul,
  blockquote {
    margin: 0;
  }

  ul {
    padding-left: 20px;
    list-style: disc;
  }

  blockquote {
    padding-left: 12px;
    border-left: 3px solid var(--color-light);
    opacity: 0.8;
  }

  a {
    color: inherit;
    text-decoration: underline;
  }
`

export const Actions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 16px;
`

export const Action = styled(Button)<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  font-size: 0.8125rem;
  font-weight: ${({ $active }) => ($active ? 700 : 400)};
  color: var(--color-light);
  opacity: ${({ $active }) => ($active ? 1 : 0.7)};

  &:hover:not(:disabled) {
    opacity: 1;
  }

  &:disabled {
    cursor: default;
  }
`
