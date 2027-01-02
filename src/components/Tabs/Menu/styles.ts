import { css, styled } from 'styled-components'
import { Button } from '@/styles/resets'

export const MenuNav = styled.nav`
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 80px - 32px);
  padding: 24px 24px 0;
  border-radius: 16px 16px 0 0;
  background-color: var(--color-primary-700);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  user-select: none;
`

export const MenuList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0;
  flex: 1;

  > li:not(:last-child) {
    margin-bottom: 16px;
  }

  > [open] > summary {
    background-color: var(--color-primary-400);
  }

  [open] > summary svg {
    transform: rotate(180deg);
  }
`

export const Submenu = styled.ul<{ $loading: boolean }>`
  max-height: 200px;
  overflow-y: ${(props) => (props.$loading ? 'hidden' : 'auto')};
  margin: -24px 0 0 0;
  padding: 40px 24px 24px;
  list-style: none;
  background-color: var(--color-primary-500);
  border-radius: 0 0 16px 16px;
  opacity: ${(props) => (props.$loading ? '.5' : '1')};

  > li {
    &:not(:last-child) {
      margin-bottom: 12px;
    }
  }

  a {
    text-decoration: none;
    color: var(--color-light);
  }
`

export const MenuTitle = styled.summary`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  width: 100%;
  height: 40px;
  padding: 0 24px;
  border-radius: 20px;
  background-color: var(--color-primary-500);
  text-transform: uppercase;
  font-weight: 600;
  color: var(--color-light);
  cursor: pointer;

  svg {
    width: 24px;
    margin-left: auto;
    transform: rotate(0deg);
  }
`

const facetRow = css`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 24px;
  color: var(--color-light);

  strong {
    font-size: 16px;
    font-weight: 600;
    line-height: 120%;
  }

  span {
    font-size: 14px;
    opacity: 0.5;
  }

  &:hover strong {
    text-decoration: underline;
  }
`

export const FacetLink = styled.a`
  ${facetRow}
`

export const DecadeTitle = styled.summary`
  ${facetRow}
  cursor: pointer;
  list-style: none;

  &::-webkit-details-marker {
    display: none;
  }

  svg {
    width: 16px;
    margin-left: auto;
  }
`

export const DecadeYears = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 12px 0 4px;
  padding: 0 0 0 16px;
  list-style: none;
`

export const MenuMessage = styled.p`
  font-size: 14px;
  color: var(--color-primary-100);
`

export const MenuRetry = styled(Button)`
  font-size: inherit;
  color: var(--color-light);
  text-decoration: underline;
`

export const MenuShortcuts = styled.div`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
`

/** Ações do menu: atalhos discretos, sem a pílula usada na navegação. */
export const MenuShortcut = styled(Button)`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-light);

  svg {
    width: 24px;
  }

  &:hover {
    color: var(--color-primary-200);
  }

  &:disabled {
    opacity: 0.5;
    cursor: progress;
  }
`

/* Fica na faixa ao lado do logo da tab bar (40px) e não rola com o menu. */
export const MenuFooter = styled.footer`
  position: sticky;
  z-index: 2;
  bottom: 0;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  margin: 16px -24px 0;
  padding: 0 24px;
  background-color: var(--color-primary-700);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-primary-300);
  white-space: nowrap;

  small {
    font-size: inherit;
  }

  a {
    padding: 12px 0;
    color: inherit;
    text-decoration: none;

    &:hover {
      color: var(--color-light);
      text-decoration: underline;
    }
  }

  div {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  /* No celular só isto cabe ao lado do logo: o ano e, acima, as novidades. */
  @media (max-width: 639px) {
    div {
      flex-direction: column-reverse;
      align-items: flex-start;
      gap: 0;
      line-height: 1.4;
    }

    div a {
      padding: 0;
    }
  }

  span {
    @media (max-width: 639px) {
      display: none;
    }
  }
`

export const MenuSocial = styled.ul`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  margin: 16px 0 0;
  padding: 8px 0;
  list-style: none;
  gap: 24px;

  a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--color-light);
    font-size: 14px;
    text-decoration: none;
    font-weight: 600;
    transition: transform 0.2s ease-in-out;

    &:hover {
      transform: scale(0.5);
    }
  }

  svg {
    width: 24px;
  }
`
