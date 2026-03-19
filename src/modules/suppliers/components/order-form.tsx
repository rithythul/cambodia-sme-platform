'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CurrencyDisplay } from '@/components/shared/currency-display'

type OrderType = 'purchase' | 'sales'
type Currency = 'USD' | 'KHR'

interface Contact {
  id: string
  name: string
}

interface OrderItem {
  description: string
  quantity: number
  unitPriceCents: number
}

export function OrderForm() {
  const t = useTranslations('orders')
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string

  const [type, setType] = useState<OrderType>('purchase')
  const [contactId, setContactId] = useState('')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [items, setItems] = useState<OrderItem[]>([
    { description: '', quantity: 1, unitPriceCents: 0 },
  ])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/contacts')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setContacts(data))
      .catch(() => setContacts([]))
  }, [])

  function addItem() {
    setItems((prev) => [...prev, { description: '', quantity: 1, unitPriceCents: 0 }])
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof OrderItem, value: string | number) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    )
  }

  const totalCents = items.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.unitPriceCents || 0),
    0,
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          currency,
          contactId: contactId || undefined,
          items: items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
          })),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to create order')
      }

      router.push(`/${locale}/business/orders`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setSubmitting(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{t('newOrder')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Order Type toggle */}
          <div className="space-y-2">
            <Label>{t('status')}</Label>
            <div className="flex gap-2">
              {(['purchase', 'sales'] as OrderType[]).map((option) => (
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

          {/* Contact picker */}
          {contacts.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="contact">Contact</Label>
              <select
                id="contact"
                value={contactId}
                onChange={(e) => setContactId(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">— No contact —</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Currency selector */}
          <div className="space-y-2">
            <Label>{t('total')}</Label>
            <div className="flex gap-2">
              {(['USD', 'KHR'] as Currency[]).map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={currency === option ? 'default' : 'outline'}
                  className="flex-1 min-h-[44px]"
                  onClick={() => setCurrency(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="space-y-3">
            <Label>{t('items')}</Label>
            {items.map((item, index) => (
              <div key={index} className="flex gap-2 items-start">
                <Input
                  type="text"
                  placeholder={t('description')}
                  value={item.description}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className="flex-1 min-h-[44px]"
                  required
                />
                <Input
                  type="number"
                  placeholder={t('quantity')}
                  value={item.quantity}
                  min={1}
                  onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                  className="w-20 min-h-[44px]"
                  required
                />
                <Input
                  type="number"
                  placeholder={t('unitPrice')}
                  value={item.unitPriceCents}
                  min={1}
                  onChange={(e) =>
                    updateItem(index, 'unitPriceCents', parseInt(e.target.value) || 0)
                  }
                  className="w-28 min-h-[44px]"
                  required
                />
                {items.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[44px] px-3"
                    onClick={() => removeItem(index)}
                  >
                    &times;
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              className="w-full min-h-[44px]"
              onClick={addItem}
            >
              + {t('addItem')}
            </Button>
          </div>

          {/* Running total */}
          <div className="flex justify-between items-center py-3 border-t font-semibold">
            <span>{t('total')}</span>
            <CurrencyDisplay cents={totalCents} currency={currency} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full min-h-[44px]" disabled={submitting}>
            {submitting ? 'Saving...' : t('newOrder')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
