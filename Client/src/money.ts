export const CURRENCIES = [
  'AUD', 'BRL', 'CAD', 'CHF', 'CNY', 'CZK', 'DKK', 'EUR', 'GBP', 'HKD',
  'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'JPY', 'KRW', 'MXN', 'MYR', 'NOK',
  'NZD', 'PHP', 'PLN', 'RON', 'SEK', 'SGD', 'THB', 'TRY', 'USD', 'ZAR',
]

export const AMOUNT_INPUT = { type: 'number', inputMode: 'decimal', min: 0, max: 99999999.99, step: 0.01 } as const
export const AMOUNT_ERROR = 'Enter an amount from 0 to 99,999,999.99, with up to 2 decimals'

export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: currency === 'ILS' ? 'symbol' : 'code',
    trailingZeroDisplay: 'stripIfInteger',
  }).format(amount)
}
