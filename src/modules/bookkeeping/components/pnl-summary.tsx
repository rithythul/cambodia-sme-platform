'use client'

import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CurrencyDisplay } from '@/components/shared/currency-display'

interface TransactionLike {
  type: string
  amountCents: number
  currency?: 'USD' | 'KHR'
}

interface PnlSummaryProps {
  transactions: TransactionLike[]
}

// Pure function — duplicated here so no server-only imports leak into the browser bundle
function getPnlSummary(transactions: TransactionLike[]) {
  let totalIncomeCents = 0
  let totalExpenseCents = 0
  for (const txn of transactions) {
    if (txn.type === 'income') totalIncomeCents += txn.amountCents
    else if (txn.type === 'expense') totalExpenseCents += txn.amountCents
  }
  return {
    totalIncomeCents,
    totalExpenseCents,
    netProfitCents: totalIncomeCents - totalExpenseCents,
  }
}

export function PnlSummary({ transactions }: PnlSummaryProps) {
  const t = useTranslations('transactions')
  const { totalIncomeCents, totalExpenseCents, netProfitCents } = getPnlSummary(transactions)

  // Use USD as the display currency for the summary
  const displayCurrency: 'USD' | 'KHR' = 'USD'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-green-700">
            {t('totalIncome')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CurrencyDisplay
            cents={totalIncomeCents}
            currency={displayCurrency}
            className="text-xl font-bold text-green-700"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-red-700">
            {t('totalExpense')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CurrencyDisplay
            cents={totalExpenseCents}
            currency={displayCurrency}
            className="text-xl font-bold text-red-700"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle
            className={`text-sm font-medium ${
              netProfitCents >= 0 ? 'text-green-700' : 'text-red-700'
            }`}
          >
            {t('netProfit')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CurrencyDisplay
            cents={Math.abs(netProfitCents)}
            currency={displayCurrency}
            className={`text-xl font-bold ${
              netProfitCents >= 0 ? 'text-green-700' : 'text-red-700'
            }`}
          />
          {netProfitCents < 0 && (
            <span className="text-xs text-red-600">(-)</span>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
