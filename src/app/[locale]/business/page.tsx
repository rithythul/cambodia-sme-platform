import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function BusinessPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'business' })

  const sections = [
    {
      href: `/${locale}/business/transactions`,
      title: t('transactions'),
      description: 'Track income and expenses, view P&L',
    },
    {
      href: `/${locale}/business/inventory`,
      title: t('inventory'),
      description: 'Manage products and stock levels',
    },
    {
      href: `/${locale}/business/processing`,
      title: t('processing'),
      description: 'Log processing batches and conversions',
    },
    {
      href: `/${locale}/business/contacts`,
      title: t('contacts'),
      description: 'Suppliers, buyers, and partners',
    },
    {
      href: `/${locale}/business/orders`,
      title: t('orders'),
      description: 'Purchase and sales orders',
    },
    {
      href: `/${locale}/business/invoices`,
      title: t('invoices'),
      description: 'Create and send invoices',
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t('title')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="block">
            <Card className="h-full hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="text-sm text-primary font-medium">
                  Open →
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
