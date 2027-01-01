import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../api'
import { focusFirstError, getInput, readForm } from '../forms'
import { AMOUNT_ERROR } from '../money'
import { TIME_FIELDS, toTimeBody, validateTimes } from '../timeRange'
import type { Trip } from '../trips'
import { TextField } from './Field'
import './FormCard.css'
import { PriceField } from './PriceField'
import { TimeFields } from './TimeFields'

const FIELDS = ['title', ...TIME_FIELDS, 'price', 'currency'] as const
type Values = Record<(typeof FIELDS)[number], string>
type Errors = Partial<Record<keyof Values | 'form', string>>

interface ProposalFormProps {
  trip: Trip
  onSaved: () => void
  onCancel: () => void
}

export function ProposalForm({ trip, onSaved, onCancel }: ProposalFormProps) {
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = readForm(form, FIELDS)
    const invalid: Errors = validateTimes(form, values)
    if (!values.title) invalid.title = 'Give the activity a title'
    if (!getInput(form, 'price').validity.valid) invalid.price = AMOUNT_ERROR
    setErrors(invalid)
    if (focusFirstError(form, FIELDS, invalid)) return

    setPending(true)
    const { start_local, start_tz, end_local } = toTimeBody(values)
    try {
      await request(`/trips/${trip.id}/proposals`, 'POST', {
        title: values.title,
        start_local,
        start_tz,
        end_local,
        est_price: values.price ? Number(values.price) : null,
        currency: values.price ? values.currency : null,
      })
      onSaved()
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setErrors(focusFirstError(form, FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
      setPending(false)
    }
  }

  return (
    <form className="form-card proposal-form" aria-label="New proposal" onSubmit={handleSubmit} noValidate>
      <TextField
        label="What should the group do?"
        name="title"
        maxLength={100}
        autoComplete="off"
        autoFocus
        error={errors.title}
      />
      <TimeFields trip={trip} errors={errors} />
      <PriceField label="Estimated price (optional)" showRate error={errors.price} />
      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button-primary" disabled={pending}>
          Propose
        </button>
      </div>
    </form>
  )
}
