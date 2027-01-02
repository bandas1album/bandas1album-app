import styled from 'styled-components'

export const Content = styled.article`
  width: 100%;
  max-width: 768px;
  margin: 0 auto;
  padding: 32px 32px 160px;
  line-height: 1.6;

  h2 {
    margin: 32px 0 8px;
    font-size: 18px;
    font-weight: 600;
  }

  p,
  ul {
    margin: 0 0 16px;
  }

  ul {
    padding-left: 20px;
  }

  a {
    color: inherit;
  }

  button {
    max-width: 320px;
    background-color: var(--color-primary-400);
  }
`
