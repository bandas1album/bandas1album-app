import { css, styled } from 'styled-components'
import { Button } from '@/styles/resets'

export const ExploreBox = styled.section`
  padding: 4px 4px 20px;
  border-radius: 20px;
  background-color: var(--color-primary-500);
`

export const ExploreTabs = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 16px;
  background-color: var(--color-primary-700);
`

export const ExploreTab = styled(Button)`
  height: 32px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-primary-100);
  transition: 0.2s background-color ease;

  &:focus-visible {
    outline-offset: -2px;
  }

  &:hover {
    color: var(--color-light);
  }

  &[aria-pressed='true'] {
    background-color: var(--color-primary-400);
    color: var(--color-light);
  }
`

export const ChipList = styled.ul<{ $divided?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 16px 0;
  padding: 0;
  list-style: none;

  ${(props) =>
    props.$divided &&
    css`
      padding-top: 16px;
      border-top: 1px solid var(--color-primary-400);
    `}
`

const chip = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px;
  background-color: var(--color-primary-700);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-light);
  text-decoration: none;
  transition: 0.2s background-color ease;

  span {
    font-size: 12px;
    color: var(--color-primary-100);
  }

  &:hover,
  &[aria-pressed='true'],
  &[aria-current='page'] {
    background-color: var(--color-primary-400);
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
`

export const ChipLink = styled.a`
  ${chip}
`

export const ChipButton = styled(Button)`
  ${chip}
`

export const TextButton = styled(Button)`
  height: 32px;
  padding: 0 4px;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-primary-100);
  text-decoration: underline;

  &:focus-visible {
    outline-offset: 0;
  }

  &:hover {
    color: var(--color-light);
  }
`

export const ExploreMessage = styled.p`
  min-height: 112px;
  margin: 16px 16px 0;
  font-size: 14px;
  line-height: 32px;
  color: var(--color-primary-100);
`
