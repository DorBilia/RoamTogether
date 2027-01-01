import { useState } from 'react'
import { AMOUNT_INPUT, CURRENCIES, formatMoney } from '../money'
import { useRequest } from '../useRequest'
import { Field } from './Field'
import './PriceField.css'

const rateFormat = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 })

function RateHint({ currency, price }: { currency: string; price: string }) {
  const { data, error } = useRequest<{ rate: number }>(`/rates/${currency}`)
  if (error) return <p className="field-hint">The exchange rate isn't available right now.</p>
  if (!data) return <p className="field-hint">Loading the exchange rate…</p>

  return (
    <p className="field-hint price-rate">
      <span>
        Current rate: 1 {currency} ≈ ₪{rateFormat.format(data.rate)}
      </span>
      {Number(price) > 0 && <strong>≈ {formatMoney(Number(price) * data.rate, 'ILS')}</strong>}
    </p>
  )
}

interface PriceFieldProps {
  label: string
  defaultPrice?: number | null
  defaultCurrency?: string | null
  showRate?: boolean
  error?: string
}

export function PriceField({ label, defaultPrice, defaultCurrency, showRate = false, error }: PriceFieldProps) {
  const [currency, setCurrency] = useState(defaultCurrency ?? 'ILS')
  const [price, setPrice] = useState(String(defaultPrice ?? ''))

  return (
    <Field label={label} name="price" error={error}>
      <div className="price-inputs">
        <select
          name="currency"
          aria-label="Currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
        >
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
        <input
          {...AMOUNT_INPUT}
          id="price"
          name="price"
          defaultValue={price}
          onChange={(event) => setPrice(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error && 'price-error'}
        />
      </div>
      {showRate && currency !== 'ILS' && <RateHint currency={currency} price={price} />}
    </Field>
  )
}
