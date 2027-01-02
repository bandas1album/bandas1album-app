import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import * as W from '../styles'
import * as S from './styles'
import { Exit, Headset, Push, Star } from '@styled-icons/ionicons-solid'
import Image from 'next/image'
import { gaEvent } from '@/lib/gtag'

export default function AuthProfile() {
  const { logout, user } = useAuth()
  const { close } = useAuthUI()
  return (
    <>
      <W.ViewTitle>Perfil</W.ViewTitle>
      <S.UserInfos>
        <S.Avatar>
          <Image
            fill
            sizes="104px"
            src={user?.avatar || ''}
            alt={user?.name || ''}
            style={{ objectFit: 'cover', borderRadius: '50%' }}
          />
        </S.Avatar>
        <S.Name>{user?.name.split(' ')[0]}</S.Name>
        <S.Email>{user?.email}</S.Email>
      </S.UserInfos>

      <S.UserStats>
        <S.StatLink href="/conta/ouvidos" onClick={close}>
          <S.StatIcon>
            <Headset />
          </S.StatIcon>
          <S.StatValue>{user?.stats.listened}</S.StatValue>
          <S.StatTitle>Álbuns ouvidos</S.StatTitle>
        </S.StatLink>
        <S.StatLink href="/conta/favoritos" onClick={close}>
          <S.StatIcon>
            <Star />
          </S.StatIcon>
          <S.StatValue>{user?.stats.favorited}</S.StatValue>
          <S.StatTitle>Álbuns favoritados</S.StatTitle>
        </S.StatLink>
        <S.Stat>
          <S.StatIcon>
            <Push />
          </S.StatIcon>
          <S.StatValue>{user?.stats.published}</S.StatValue>
          <S.StatTitle>Álbuns publicados</S.StatTitle>
        </S.Stat>
      </S.UserStats>

      <S.UserMenu>
        <S.UserMenuItem
          onClick={() => {
            gaEvent('logout', { method: 'client' })
            logout()
          }}
        >
          <Exit />
          <span>Sair</span>
        </S.UserMenuItem>
      </S.UserMenu>
    </>
  )
}
