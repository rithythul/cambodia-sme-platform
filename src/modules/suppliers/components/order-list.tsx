'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { CurrencyDisplay } from '@/components/shared/currency-display'

type OrderStatus = 'draft' | 'confirmed' | 'fulfilled' | 'cancelled'
type OrderType = 'purchase' | 'sales'

interface Order {
  id: string
  type: OrderType
  status: OrderStatus
  totalCents: number
  currency: 'USD' | 'KHR'
  contact: { id: string; name: string } | null
  createdAt: string
}

const statusBadgeClass: Record<OrderStatus, string> = {
  draft: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
  confirmed: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  fulfilled: 'bg-green-100 text-green-800 hover:bg-green-100',
  cancelled: 'bg-red-100 text-red-800 hover:bg-red-100',
}

const typeBadgeClass: Record<OrderType, string> = {
  purchase: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
  sales: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
}

export function OrderList() {
  const t = useTranslations('orders')
  const tEmpty = useTranslations('empty')

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/orders')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load orders')
        return res.json()
      })
      .then((data) => {
        setOrders(data)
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

  if (orders.length === 0) {
    return <EmptyState message={tEmpty('suppliers')} />
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardContent className="flex items-start justify-between gap-3 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="secondary"
                  className={typeBadgeClass[order.type]}
                >
                  {t(order.type)}
                </Badge>
                <Badge
                  variant="secondary"
                  className={statusBadgeClass[order.status]}
                >
                  {t(order.status)}
                </Badge>
              </div>
              {order.contact && (
                <p className="text-sm font-medium mt-1">{order.contact.name}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <CurrencyDisplay
                cents={order.totalCents}
                currency={order.currency}
                className="font-semibold text-sm"
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
