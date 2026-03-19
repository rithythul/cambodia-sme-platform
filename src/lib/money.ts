type CurrencyCode = 'USD' | 'KHR'

export function centsToDisplay(cents: number): number {
  return cents / 100
}

export function displayToCents(display: number): number {
  return Math.round(display * 100)
}

export function convertCurrency(
  amountCents: number,
  exchangeRate: number
): number {
  return Math.round(amountCents * exchangeRate)
}

export function formatMoney(cents: number, currency: CurrencyCode): string {
  const display = centsToDisplay(cents)

  if (currency === 'KHR') {
    const whole = Math.round(display)
    return `៛${whole.toLocaleString('en-US')}`
  }

  return `$${display.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
