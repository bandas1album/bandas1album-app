import { useMessages } from '@/i18n'
import { useAuth } from '@/contexts/AuthContext'
import { useAuthUI } from '@/contexts/AuthUIContext'
import * as W from '../styles'
import * as S from './styles'
import {
  Exit,
  Headset,
  MusicalNotes,
  Push,
  Star
} from '@styled-icons/ionicons-solid'
import Image from 'next/image'
import Link from 'next/link'
import { gaEvent } from '@/lib/gtag'

export default function AuthProfile() {
  const t = useMessages()
  const { logout, user } = useAuth()
  const { close } = useAuthUI()
  return (
    <>
      <W.ViewTitle>{t.auth.profile.title}</W.ViewTitle>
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
        <S.StatLink href="/account/listened" onClick={close}>
          <S.StatIcon>
            <Headset />
          </S.StatIcon>
          <S.StatValue>{user?.stats.listened}</S.StatValue>
          <S.StatTitle>{t.auth.profile.listened}</S.StatTitle>
        </S.StatLink>
        <S.StatLink href="/account/favorites" onClick={close}>
          <S.StatIcon>
            <Star />
          </S.StatIcon>
          <S.StatValue>{user?.stats.favorited}</S.StatValue>
          <S.StatTitle>{t.auth.profile.favorited}</S.StatTitle>
        </S.StatLink>
        <S.Stat>
          <S.StatIcon>
            <Push />
          </S.StatIcon>
          <S.StatValue>{user?.stats.published}</S.StatValue>
          <S.StatTitle>{t.auth.profile.published}</S.StatTitle>
        </S.Stat>
      </S.UserStats>

      <S.UserMenu>
        <S.UserMenuItem as={Link} href="/account/playlists" onClick={close}>
          <MusicalNotes />
          <span>{t.playlists.title}</span>
        </S.UserMenuItem>
        <S.UserMenuItem
          onClick={() => {
            gaEvent('logout', { method: 'client' })
            logout()
          }}
        >
          <Exit />
          <span>{t.auth.profile.signOut}</span>
        </S.UserMenuItem>
      </S.UserMenu>
    </>
  )
}
