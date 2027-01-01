import { AMOUNT_INPUT, CURRENCIES } from '../money'
import { Field } from './Field'
import './PriceField.css'

export function PriceField({ label, error }: { label: string; error?: string }) {
  return (
    <Field label={label} name="price" error={error}>
      <div className="price-inputs">
        <select name="currency" aria-label="Currency" defaultValue="ILS">
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
        <input
          {...AMOUNT_INPUT}
          id="price"
          name="price"
          aria-invalid={Boolean(error)}
          aria-describedby={error && 'price-error'}
        />
      </div>
    </Field>
  )
}
