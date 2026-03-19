'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ProductList } from '@/modules/inventory/components/product-list'

export default function InventoryPage() {
  const t = useTranslations('inventory')
  const params = useParams()
  const locale = params.locale as string

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <Button
          render={<Link href={`/${locale}/business/inventory/new`} />}
          className="min-h-[44px]"
        >
          {t('newProduct')}
        </Button>
      </div>

      <ProductList />
    </div>
  )
}
