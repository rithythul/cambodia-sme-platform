'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type ContactType = 'supplier' | 'buyer' | 'both'

export function ContactForm() {
  const t = useTranslations('contacts')
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState<ContactType>('supplier')
  const [paymentTerms, setPaymentTerms] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: phone || undefined,
          type,
          paymentTerms: paymentTerms || undefined,
          notes: notes || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to create contact')
      }

      router.push(`/${locale}/business/contacts`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setSubmitting(false)
    }
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>{t('newContact')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">{t('name')}</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('name')}
              className="min-h-[44px]"
              required
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone">{t('phone')}</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+855 12 345 678"
              className="min-h-[44px]"
            />
          </div>

          {/* Type selector */}
          <div className="space-y-2">
            <Label>{t('type')}</Label>
            <div className="flex gap-2">
              {(['supplier', 'buyer', 'both'] as ContactType[]).map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={type === option ? 'default' : 'outline'}
                  className="flex-1 min-h-[44px]"
                  onClick={() => setType(option)}
                >
                  {t(option)}
                </Button>
              ))}
            </div>
          </div>

          {/* Payment Terms */}
          <div className="space-y-2">
            <Label htmlFor="paymentTerms">{t('paymentTerms')}</Label>
            <Input
              id="paymentTerms"
              type="text"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              placeholder="Net 30"
              className="min-h-[44px]"
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">{t('notes')}</Label>
            <Input
              id="notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('notes')}
              className="min-h-[44px]"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full min-h-[44px]"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : t('newContact')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
