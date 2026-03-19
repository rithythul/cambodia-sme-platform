import { formatMoney } from '@/lib/money'

interface CurrencyDisplayProps {
  cents: number
  currency: 'USD' | 'KHR'
  className?: string
}

export function CurrencyDisplay({ cents, currency, className }: CurrencyDisplayProps) {
  return (
    <span className={className}>
      {formatMoney(cents, currency)}
    </span>
  )
}
