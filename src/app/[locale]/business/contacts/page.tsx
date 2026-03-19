'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ContactList } from '@/modules/suppliers/components/contact-list'

export default function ContactsPage() {
  const t = useTranslations('contacts')
  const params = useParams()
  const locale = params.locale as string

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <Button
          render={<Link href={`/${locale}/business/contacts/new`} />}
          className="min-h-[44px]"
        >
          {t('newContact')}
        </Button>
      </div>

      <ContactList />
    </div>
  )
}
