'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { BatchList } from '@/modules/inventory/components/batch-list'

export default function ProcessingPage() {
  const t = useTranslations('processing')
  const params = useParams()
  const locale = params.locale as string

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <Button
          render={<Link href={`/${locale}/business/processing/new`} />}
          className="min-h-[44px]"
        >
          {t('newBatch')}
        </Button>
      </div>

      <BatchList />
    </div>
  )
}
