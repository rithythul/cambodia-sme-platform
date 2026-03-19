import { getTranslations } from 'next-intl/server'
import { ChatPanel } from '@/modules/ai/components/chat-panel'

export default async function AIPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'ai' })

  return (
    <div className="h-[calc(100vh-8rem)]">
      <h1 className="text-2xl font-semibold mb-4">{t('title')}</h1>
      <ChatPanel />
    </div>
  )
}
