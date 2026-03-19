'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Invoice {
  id: string
  status: string
  totalCents: number
  currency: string
  dueDate: string | null
  createdAt: string
  contact: { name: string } | null
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-200 text-gray-700',
  sent: 'bg-blue-100 text-blue-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
}

export function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/invoices')
      .then((res) => res.json())
      .then((data) => {
        setInvoices(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return <p className="text-muted-foreground">Loading invoices...</p>
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg mb-2">No invoices yet</p>
        <p className="text-sm">Create your first invoice to get started!</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full">
        <thead className="bg-muted">
          <tr>
            <th className="text-left p-3">Invoice #</th>
            <th className="text-left p-3">Contact</th>
            <th className="text-left p-3">Status</th>
            <th className="text-right p-3">Total</th>
            <th className="text-left p-3">Due Date</th>
            <th className="text-left p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-t">
              <td className="p-3 font-mono text-sm">
                #{invoice.id.slice(-8).toUpperCase()}
              </td>
              <td className="p-3">{invoice.contact?.name || '—'}</td>
              <td className="p-3">
                <Badge className={statusColors[invoice.status] || ''}>
                  {invoice.status}
                </Badge>
              </td>
              <td className="p-3 text-right font-medium">
                {invoice.currency === 'USD' ? '$' : '៛'}
                {(invoice.totalCents / 100).toLocaleString()}
              </td>
              <td className="p-3 text-sm text-muted-foreground">
                {invoice.dueDate
                  ? format(new Date(invoice.dueDate), 'MMM d, yyyy')
                  : '—'}
              </td>
              <td className="p-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.open(`/api/invoices/${invoice.id}/pdf`, '_blank')
                  }}
                >
                  PDF
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
