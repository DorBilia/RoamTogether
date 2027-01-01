import { useState, type ReactNode } from 'react'
import { ApiError, request } from '../api'
import { focusFirstError, getInput, readForm } from '../forms'
import { ITEM_TYPES } from '../itemTypes'
import { AMOUNT_ERROR } from '../money'
import type { Expense } from '../trips'
import { SelectField, TextAreaField } from './Field'
import { PriceField } from './PriceField'
import './FormCard.css'

const FIELDS = ['item_type_id', 'price', 'currency', 'description'] as const
type Values = Record<(typeof FIELDS)[number], string>
type Errors = Partial<Record<keyof Values | 'form', string>>

function validate(form: HTMLFormElement, values: Values): Errors {
  const errors: Errors = {}
  if (!values.item_type_id) errors.item_type_id = 'Choose a category'
  if (!getInput(form, 'price').validity.valid) errors.price = AMOUNT_ERROR
  else if (!values.price) errors.price = 'Enter the amount'
  return errors
}

interface ExpenseFormProps {
  tripId: number
  expense?: Expense
  defaultCurrency?: string
  message?: string
  onSaved: () => void
  onSavedAddAnother?: (currency: string) => void
  children?: ReactNode
}

export function ExpenseForm({
  tripId,
  expense,
  defaultCurrency,
  message,
  onSaved,
  onSavedAddAnother,
  children,
}: ExpenseFormProps) {
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  async function save(form: HTMLFormElement, done: (currency: string) => void) {
    const values = readForm(form, FIELDS)
    const invalid = validate(form, values)
    setErrors(invalid)
    if (focusFirstError(form, FIELDS, invalid)) return

    setPending(true)
    const path = `/trips/${tripId}/expenses`
    const body = {
      item_type_id: Number(values.item_type_id),
      amount: Number(values.price),
      currency: values.currency,
      description: values.description || null,
    }
    try {
      await (expense ? request(`${path}/${expense.id}`, 'PUT', body) : request(path, 'POST', body))
      done(values.currency)
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setErrors(focusFirstError(form, FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
      setPending(false)
    }
  }

  return (
    <form
      className="form-card"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        save(event.currentTarget, onSaved)
      }}
    >
      {message && (
        <p className="form-success" role="status">
          {message}
        </p>
      )}
      <SelectField
        label="Category"
        name="item_type_id"
        defaultValue={expense?.item_type_id ?? ''}
        autoFocus={Boolean(message)}
        error={errors.item_type_id}
      >
        <option value="" disabled>
          Choose a category
        </option>
        {Object.entries(ITEM_TYPES).map(([id, { label }]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </SelectField>
      <PriceField
        label="Price in local currency"
        defaultPrice={expense?.amount}
        defaultCurrency={expense?.currency ?? defaultCurrency}
        showRate
        error={errors.price}
      />
      <TextAreaField
        label="Description (optional)"
        name="description"
        rows={3}
        maxLength={255}
        defaultValue={expense?.description ?? ''}
        error={errors.description}
      />

      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}

      <div className="form-actions">
        {children}
        {onSavedAddAnother && (
          <button
            type="button"
            className="button-secondary"
            disabled={pending}
            onClick={(event) => save(event.currentTarget.form!, onSavedAddAnother)}
          >
            Save & add another
          </button>
        )}
        <button type="submit" className="button-primary" disabled={pending}>
          {expense ? 'Save changes' : 'Save expense'}
        </button>
      </div>
    </form>
  )
}
