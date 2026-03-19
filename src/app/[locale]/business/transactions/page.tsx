'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { PnlSummary } from '@/modules/bookkeeping/components/pnl-summary'
import { TransactionList } from '@/modules/bookkeeping/components/transaction-list'

interface Transaction {
  id: string
  type: string
  amountCents: number
  currency: 'USD' | 'KHR'
  description: string | null
  date: string
}

export default function TransactionsPage() {
  const t = useTranslations('transactions')
  const params = useParams()
  const locale = params.locale as string

  const [transactions, setTransactions] = useState<Transaction[]>([])

  useEffect(() => {
    fetch('/api/transactions')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTransactions(data)
      })
      .catch(() => {/* silently ignore */})
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <Button
          render={<Link href={`/${locale}/business/transactions/new`} />}
          className="min-h-[44px]"
        >
          {t('new')}
        </Button>
      </div>

      <PnlSummary transactions={transactions} />

      <TransactionList />
    </div>
  )
}
