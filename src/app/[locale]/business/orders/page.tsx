'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { OrderList } from '@/modules/suppliers/components/order-list'

export default function OrdersPage() {
  const t = useTranslations('orders')
  const params = useParams()
  const locale = params.locale as string

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <Button
          render={<Link href={`/${locale}/business/orders/new`} />}
          className="min-h-[44px]"
        >
          {t('newOrder')}
        </Button>
      </div>

      <OrderList />
    </div>
  )
}
