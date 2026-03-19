import { getTranslations } from 'next-intl/server'
import { InvoiceList } from '@/modules/invoicing/components/invoice-list'

export default async function InvoicesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'invoices' })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <a
          href={`/${locale}/business/invoices/new`}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {t('newInvoice')}
        </a>
      </div>
      <InvoiceList />
    </div>
  )
}
