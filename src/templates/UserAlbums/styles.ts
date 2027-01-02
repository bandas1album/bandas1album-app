import styled from 'styled-components'

export const Message = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 384px;
  margin: 0 auto;
  padding: 64px 32px;
  text-align: center;
  line-height: 1.5;

  p {
    margin: 0;
  }

  button {
    background-color: var(--color-primary-400);
  }
`
