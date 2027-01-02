import { useMessages } from '@/i18n'
import { Input } from '@/components/Input'
import * as S from '../styles'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import {
  AlertCircle,
  ArrowBack,
  LockClosed
} from '@styled-icons/ionicons-solid'
import { useState, useEffect } from 'react'
import { TResetPasswordParams } from '@/api/Auth/ResetPassword/types'
import { useAuthUI } from '@/contexts/AuthUIContext'

type TResetPassword = {
  onSubmit: (form: TResetPasswordParams) => void
  isError: boolean
  isSuccess: boolean
  isSubmitting: boolean
  message: string
  reset: () => void
}

export const AuthResetPassword = ({
  onSubmit,
  isError,
  isSuccess,
  isSubmitting,
  message,
  reset
}: TResetPassword) => {
  const t = useMessages()
  const { open, resetCredentials, clearResetCredentials } = useAuthUI()
  const [form, setForm] = useState<TResetPasswordParams>({
    key: resetCredentials?.key || '',
    login: resetCredentials?.login || '',
    password: ''
  })

  useEffect(() => {
    if (!resetCredentials) return
    setForm((fields) => ({
      ...fields,
      key: resetCredentials.key,
      login: resetCredentials.login
    }))
  }, [resetCredentials])

  return (
    <>
      {isSuccess ? (
        <S.ViewSuccess>
          <S.ViewTitle>{message}</S.ViewTitle>
          <S.ViewSubtitle>{t.auth.reset.doneText}</S.ViewSubtitle>
          <ButtonFull
            onClick={() => {
              clearResetCredentials()
              reset()
              open('login')
            }}
            label={t.auth.reset.doneButton}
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
          <S.FormTitle>{t.auth.reset.title}</S.FormTitle>

          <Input
            required={true}
            id="username"
            type="password"
            label={t.auth.password}
            icon={<LockClosed />}
            onChange={(e) =>
              setForm((fields) => ({
                ...fields,
                password: e.target.value
              }))
            }
          ></Input>
          <ButtonFull
            type="submit"
            disabled={isSubmitting || !form.key || !form.login}
            label={isSubmitting ? t.auth.reset.submitting : t.auth.reset.submit}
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
