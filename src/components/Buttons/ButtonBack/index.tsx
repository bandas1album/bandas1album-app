import { useMessages } from '@/i18n'
import { useRouter } from 'next/router'
import { Back } from './styles'
import { ChevronBack } from '@styled-icons/ionicons-solid'

export default function ButtonBack({ disabled }: { disabled: boolean }) {
  const t = useMessages()
  const router = useRouter()

  return (
    <Back
      aria-label={t.common.back}
      onClick={() => router.back()}
      disabled={disabled}
    >
      <ChevronBack aria-hidden size={20} />
    </Back>
  )
}
