import { css, styled } from 'styled-components'
import { Button } from '@/styles/resets'

export const Content = styled.div`
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px 32px 32px;

  @media (max-width: 767px) {
    padding: 20px 20px 28px;
  }
`

export const Message = styled.p`
  margin: 0;
  padding: 32px;
  font-size: 14px;
  text-align: center;
  color: var(--color-primary-100);
`

export const Retry = styled(Button)`
  font-size: 14px;
  color: var(--color-light);
  text-decoration: underline;
`

export const Stats = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 16px 40px;
  margin: 0 0 28px;
  padding: 0;
  list-style: none;

  li {
    font-size: 12px;
    color: var(--color-primary-100);
  }

  strong {
    display: block;
    font-size: 24px;
    font-weight: 600;
    color: var(--color-light);
  }

  @media (max-width: 767px) {
    gap: 16px 28px;
  }
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px 48px;

  @media (max-width: 767px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
`

export const Title = styled.h2`
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-light);
`

export const Bars = styled.ol`
  display: flex;
  align-items: flex-end;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    flex: 1;
    min-width: 0;
    max-width: 56px;
  }

  a,
  div {
    display: block;
    font-size: 12px;
    text-align: center;
    text-decoration: none;
    color: var(--color-primary-100);
  }

  span {
    display: block;
    min-height: 15px;
  }

  i {
    display: block;
    margin: 4px 0;
    border-radius: 4px 4px 0 0;
    background-color: var(--color-primary-200);
    transition: 0.2s background-color ease;
  }

  a:hover i {
    background-color: var(--color-warning-500);
  }
`

export const Chips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`

const chip = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 12px;
  border-radius: 16px;
  background-color: var(--color-primary-500);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-light);
  text-decoration: none;

  span {
    font-size: 12px;
    color: var(--color-primary-100);
  }
`

export const Chip = styled.span`
  ${chip}
`

export const ChipLink = styled.a`
  ${chip}
  transition: 0.2s background-color ease;

  &:hover {
    background-color: var(--color-primary-700);
  }

  &:focus-visible {
    outline-offset: 2px;
  }
`

export const Pearl = styled.a`
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--color-light);
  text-decoration: none;

  img {
    flex: none;
    border-radius: 8px;
    object-fit: cover;
  }

  > span {
    min-width: 0;
  }

  strong,
  span span,
  small {
    display: block;
    font-size: 14px;
  }

  strong {
    font-size: 16px;
    font-weight: 600;
  }

  small {
    margin-top: 4px;
    font-size: 12px;
    color: var(--color-primary-100);
  }

  &:hover strong {
    text-decoration: underline;
  }
`
