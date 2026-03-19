'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function InvoiceForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    contactId: '',
    orderId: '',
    totalCents: '',
    currency: 'USD',
    dueDate: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactId: form.contactId || undefined,
          orderId: form.orderId || undefined,
          totalCents: Math.round(parseFloat(form.totalCents) * 100),
          currency: form.currency,
          dueDate: form.dueDate || undefined,
        }),
      })

      if (res.ok) {
        router.push('/business/invoices')
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create invoice')
      }
    } catch (err) {
      alert('Failed to create invoice')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="totalCents">Amount</Label>
        <div className="flex gap-2">
          <Input
            id="totalCents"
            type="number"
            step="0.01"
            value={form.totalCents}
            onChange={(e) => setForm({ ...form, totalCents: e.target.value })}
            placeholder="0.00"
            required
          />
          <select
            className="flex h-9 w-24 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
          >
            <option value="USD">USD</option>
            <option value="KHR">KHR</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contactId">Contact (optional)</Label>
        <Input
          id="contactId"
          value={form.contactId}
          onChange={(e) => setForm({ ...form, contactId: e.target.value })}
          placeholder="Contact ID"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dueDate">Due Date (optional)</Label>
        <Input
          id="dueDate"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Invoice'}
      </Button>
    </form>
  )
}
