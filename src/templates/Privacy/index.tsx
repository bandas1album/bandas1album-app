import { NextSeo } from 'next-seo'
import PageHeader from '@/components/PageHeader'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { setConsent, useConsent } from '@/lib/consent'
import { SITE_URL } from '@/lib/seo/site'
import * as S from './styles'

export default function PrivacyTemplate() {
  const consent = useConsent()

  return (
    <>
      <NextSeo
        title="Privacidade | Bandas 1 Álbum"
        description="Quais dados o Bandas 1 Álbum usa, para quê, e como mudar sua escolha de cookies."
        canonical={`${SITE_URL}/sobre/privacidade`}
      />
      <PageHeader>Privacidade</PageHeader>
      <S.Content>
        <p>
          Esta página explica quais dados o Bandas 1 Álbum usa e como você pode
          controlá-los.
        </p>

        <h2>Se você só navega</h2>
        <p>
          Com o seu aceite, usamos o Google Analytics para saber quais páginas
          são visitadas e o que é buscado no site. Sem o aceite, ele não é
          carregado.
        </p>

        <h2>Se você cria uma conta</h2>
        <p>
          Guardamos nome, usuário, e-mail, senha (de forma cifrada) e os álbuns
          que você marca como favoritos ou ouvidos. Usamos esses dados para
          manter a sua conta e recuperar a sua senha. Seu acesso fica salvo no
          navegador até você sair. A foto do perfil vem do Gravatar, a partir do
          seu e-mail.
        </p>

        <h2>Serviços de terceiros</h2>
        <p>
          Estes serviços podem usar cookies próprios e seguem suas próprias
          políticas:
        </p>
        <ul>
          <li>
            Disqus, nos comentários: com o aceite, carrega quando você chega a
            eles; sem o aceite, só se você tocar em “Ver comentários”.
          </li>
          <li>YouTube, quando você toca uma música.</li>
          <li>Spotify, nas páginas que têm review em podcast.</li>
        </ul>
        <p>
          Os links de compra levam a lojas externas e alguns são de afiliado: o
          projeto pode receber uma comissão, sem custo extra para você.
        </p>

        <h2>Seus direitos</h2>
        <p>
          Você pode pedir acesso, correção ou exclusão dos seus dados pelo{' '}
          <a
            href="https://instagram.com/bandas1album"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram do projeto
          </a>
          .
        </p>

        {consent ? (
          <>
            <h2>Sua escolha de cookies</h2>
            <p>
              {consent === 'accepted'
                ? 'Você aceitou os cookies.'
                : 'Você recusou os cookies.'}
            </p>
            <ButtonFull
              type="button"
              label="Mudar minha escolha"
              onClick={() => setConsent(null)}
            />
          </>
        ) : null}
      </S.Content>
    </>
  )
}
