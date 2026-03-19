import { getTranslations } from 'next-intl/server'
import { InvoiceForm } from '@/modules/invoicing/components/invoice-form'

export default async function NewInvoicePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'invoices' })

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t('newInvoice')}</h1>
      <InvoiceForm />
    </div>
  )
}
