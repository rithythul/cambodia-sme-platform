'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'

interface Contact {
  id: string
  name: string
  phone: string | null
  type: 'supplier' | 'buyer' | 'both'
  paymentTerms: string | null
  notes: string | null
}

const typeBadgeClass: Record<Contact['type'], string> = {
  supplier: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  buyer: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
  both: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
}

export function ContactList() {
  const t = useTranslations('contacts')
  const tEmpty = useTranslations('empty')

  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/contacts')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load contacts')
        return res.json()
      })
      .then((data) => {
        setContacts(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'An error occurred')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-sm">{error}</p>
  }

  if (contacts.length === 0) {
    return <EmptyState message={tEmpty('suppliers')} />
  }

  return (
    <div className="space-y-3">
      {contacts.map((contact) => (
        <Card key={contact.id}>
          <CardContent className="flex items-start justify-between gap-3 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-sm">{contact.name}</p>
                <Badge
                  variant="secondary"
                  className={typeBadgeClass[contact.type]}
                >
                  {t(contact.type)}
                </Badge>
              </div>
              {contact.phone && (
                <p className="text-xs text-muted-foreground mt-1">{contact.phone}</p>
              )}
              {contact.paymentTerms && (
                <p className="text-xs text-muted-foreground">
                  {t('paymentTerms')}: {contact.paymentTerms}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
