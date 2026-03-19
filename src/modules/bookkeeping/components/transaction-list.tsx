'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { CurrencyDisplay } from '@/components/shared/currency-display'
import { EmptyState } from '@/components/shared/empty-state'

interface Transaction {
  id: string
  type: 'income' | 'expense'
  amountCents: number
  currency: 'USD' | 'KHR'
  description: string | null
  date: string
}

export function TransactionList() {
  const t = useTranslations('transactions')
  const tEmpty = useTranslations('empty')

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/transactions')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load transactions')
        return res.json()
      })
      .then((data) => {
        setTransactions(data)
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

  if (transactions.length === 0) {
    return <EmptyState message={tEmpty('transactions')} />
  }

  return (
    <div className="space-y-3">
      {transactions.map((txn) => (
        <Card key={txn.id}>
          <CardContent className="flex items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <Badge
                variant={txn.type === 'income' ? 'default' : 'destructive'}
                className={
                  txn.type === 'income'
                    ? 'bg-green-100 text-green-800 hover:bg-green-100'
                    : 'bg-red-100 text-red-800 hover:bg-red-100'
                }
              >
                {txn.type === 'income' ? t('income') : t('expense')}
              </Badge>
              <div className="min-w-0">
                {txn.description && (
                  <p className="text-sm font-medium truncate">{txn.description}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(txn.date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <CurrencyDisplay
              cents={txn.amountCents}
              currency={txn.currency}
              className={`font-semibold text-sm shrink-0 ${
                txn.type === 'income' ? 'text-green-700' : 'text-red-700'
              }`}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
