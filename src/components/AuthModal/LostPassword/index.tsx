import { useMessages } from '@/i18n'
import { Input } from '@/components/Input'
import * as S from '../styles'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { AlertCircle, ArrowBack, Person } from '@styled-icons/ionicons-solid'
import { useState } from 'react'
import { TLostPasswordParams } from '@/api/Auth/LostPassword/types'
import { useAuthUI } from '@/contexts/AuthUIContext'

type TLostPassword = {
  onSubmit: (form: TLostPasswordParams) => void
  reset: () => void
  isError: boolean
  isSuccess: boolean
  isSubmitting: boolean
  message: string
}

export const AuthLostPassword = ({
  onSubmit,
  reset,
  isError,
  isSuccess,
  isSubmitting,
  message
}: TLostPassword) => {
  const t = useMessages()
  const { open } = useAuthUI()
  const [form, setForm] = useState<TLostPasswordParams>({
    login: ''
  })

  return (
    <>
      {isSuccess ? (
        <S.ViewSuccess>
          <S.ViewTitle>{message}</S.ViewTitle>
          <S.ViewSubtitle>{t.auth.lost.doneText}</S.ViewSubtitle>
          <ButtonFull
            onClick={() => {
              reset()
              open('login')
            }}
            label={t.auth.backToLogin}
            type="button"
          ></ButtonFull>
        </S.ViewSuccess>
      ) : (
        <S.AuthForm
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(form)
          }}
        >
          <S.FormTitle>{t.auth.login.forgot}</S.FormTitle>
          <S.FormDescription>{t.auth.lost.description}</S.FormDescription>

          <Input
            required={true}
            id="username"
            type="text"
            label={t.auth.usernameOrEmail}
            icon={<Person />}
            onChange={(e) =>
              setForm((fields) => ({
                ...fields,
                login: e.target.value
              }))
            }
          ></Input>

          <ButtonFull
            type="submit"
            disabled={isSubmitting}
            label={isSubmitting ? t.auth.lost.submitting : t.auth.lost.submit}
          ></ButtonFull>
          <ButtonFull
            type="button"
            style="text"
            disabled={isSubmitting}
            label={t.auth.backToLogin}
            icon={<ArrowBack />}
            onClick={() => open('login')}
          ></ButtonFull>

          {isError && (
            <S.AuthMessage>
              <AlertCircle width={24} height={16} />
              <p>{message}</p>
            </S.AuthMessage>
          )}
        </S.AuthForm>
      )}
    </>
  )
}
