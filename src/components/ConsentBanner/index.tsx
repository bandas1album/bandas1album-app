import Link from 'next/link'
import { setConsent, useConsent } from '@/lib/consent'
import * as S from './styles'

export default function ConsentBanner() {
  const consent = useConsent()

  if (consent !== null) return null

  return (
    <S.Banner aria-label="Aviso de cookies">
      <p>
        Usamos cookies para entender as visitas e mostrar os comentários. Você
        escolhe. <Link href="/sobre/privacidade">Saiba mais</Link>
      </p>
      <S.Actions>
        <S.Choice type="button" onClick={() => setConsent('rejected')}>
          Recusar
        </S.Choice>
        <S.Choice type="button" onClick={() => setConsent('accepted')}>
          Aceitar
        </S.Choice>
      </S.Actions>
    </S.Banner>
  )
}
