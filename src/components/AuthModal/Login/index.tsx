import { useMessages } from '@/i18n'
import { Switch } from '@/components/Switch'
import * as S from '../styles'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { Input } from '@/components/Input'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { AlertCircle, LockClosed, Person } from '@styled-icons/ionicons-solid'
import { TGenerateTokenParams } from '@/api/Auth/GenerateToken/types'
import { useState } from 'react'

type TAuthLogin = {
  onSubmit: (form: TGenerateTokenParams) => void
  isSubmitting: boolean
  isError: boolean
}

export default function AuthLogin({
  onSubmit,
  isSubmitting,
  isError
}: TAuthLogin) {
  const t = useMessages()
  const { open } = useAuthUI()
  const [form, setForm] = useState<TGenerateTokenParams>({
    username: '',
    password: ''
  })

  const isFormValid =
    form.username.trim().length > 0 && form.password.trim().length > 0

  return (
    <>
      <S.AuthForm
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit(form)
        }}
      >
        <S.FormTitle>{t.auth.login.title}</S.FormTitle>
        <S.FormDescription>{t.auth.login.description}</S.FormDescription>
        <Switch
          onChange={(active) => !active && open('signup')}
          isActive={true}
          trueLabel={t.auth.signIn}
          falseLabel={t.auth.signUp}
        ></Switch>
        <Input
          required={true}
          id="username"
          type="text"
          label={t.auth.usernameOrEmail}
          icon={<Person />}
          onChange={(e) =>
            setForm((fields) => ({ ...fields, username: e.target.value }))
          }
        ></Input>
        <Input
          required={true}
          id="password"
          type="password"
          label={t.auth.password}
          icon={<LockClosed />}
          onChange={(e) =>
            setForm((fields) => ({ ...fields, password: e.target.value }))
          }
        ></Input>
        <ButtonFull
          type="submit"
          disabled={!isFormValid || isSubmitting}
          label={
            isSubmitting ? t.auth.login.submitting : t.auth.signInToAccount
          }
        ></ButtonFull>
        <S.AuthForgot onClick={() => open('lost')}>
          {t.auth.login.forgot}
        </S.AuthForgot>
        {isError && (
          <S.AuthMessage>
            <AlertCircle width={24} height={16} />
            <p>{t.auth.login.failed}</p>
          </S.AuthMessage>
        )}
      </S.AuthForm>
    </>
  )
}
