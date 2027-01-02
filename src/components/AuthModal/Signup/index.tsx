import { useMessages } from '@/i18n'
import { Switch } from '@/components/Switch'
import * as S from '../styles'
import { useAuthUI } from '@/contexts/AuthUIContext'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { Input } from '@/components/Input'
import { useState } from 'react'
import { AlertCircle } from '@styled-icons/ionicons-solid'
import { TCreateUserParams } from '@/api/Auth/CreateUser/types'

/** Mesmo mínimo exigido pela API. */
const MIN_PASSWORD = 8

type TAuthSignup = {
  reset: () => void
  onSubmit: (form: TCreateUserParams) => void
  isSubmitting: boolean
  isError: boolean
  message?: string
  isSuccess: boolean
}

export default function AuthSignup({
  reset,
  onSubmit,
  isSubmitting,
  isError,
  message,
  isSuccess
}: TAuthSignup) {
  const t = useMessages()
  const { open } = useAuthUI()
  const [form, setForm] = useState<TCreateUserParams>({
    name: '',
    email: '',
    username: '',
    password: ''
  })

  const isFormValid =
    form.name.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.username.trim().length > 0 &&
    form.password.length >= MIN_PASSWORD

  return (
    <>
      {isSuccess ? (
        <S.ViewSuccess>
          <S.ViewTitle>{t.auth.signup.done}</S.ViewTitle>
          <S.ViewSubtitle>{t.auth.signup.doneText}</S.ViewSubtitle>
          <ButtonFull
            onClick={() => {
              reset()
              open('login')
            }}
            label={t.auth.signInToAccount}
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
          <S.FormTitle>{t.auth.createAccount}</S.FormTitle>
          <S.FormDescription>{t.auth.signup.description}</S.FormDescription>
          <Switch
            onChange={(active) => active && open('login')}
            isActive={false}
            trueLabel={t.auth.signIn}
            falseLabel={t.auth.signUp}
          ></Switch>
          <Input
            required={true}
            id="name"
            type="text"
            label={t.auth.signup.fullName}
            onChange={(e) =>
              setForm((fields) => ({ ...fields, name: e.target.value }))
            }
          ></Input>
          <Input
            required={true}
            id="username"
            type="text"
            label={t.auth.username}
            onChange={(e) =>
              setForm((fields) => ({ ...fields, username: e.target.value }))
            }
          ></Input>
          <Input
            required={true}
            id="email"
            type="email"
            label={t.auth.signup.email}
            onChange={(e) =>
              setForm((fields) => ({ ...fields, email: e.target.value }))
            }
          ></Input>
          <Input
            required={true}
            id="password"
            type="password"
            label={t.auth.signup.password(MIN_PASSWORD)}
            minLength={MIN_PASSWORD}
            onChange={(e) =>
              setForm((fields) => ({ ...fields, password: e.target.value }))
            }
          ></Input>
          <ButtonFull
            type="submit"
            disabled={!isFormValid || isSubmitting}
            label={
              isSubmitting ? t.auth.signup.submitting : t.auth.signup.submit
            }
          ></ButtonFull>
          {isError && (
            <S.AuthMessage>
              <AlertCircle width={24} height={16} />
              <p>{message || t.auth.signup.failed}</p>
            </S.AuthMessage>
          )}
        </S.AuthForm>
      )}
    </>
  )
}
