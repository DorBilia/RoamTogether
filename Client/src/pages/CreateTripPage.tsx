import { ChevronLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, request } from '../api'
import { SelectField, TextField } from '../components/Field'
import { groupedTimeZones } from '../timeZones'
import type { Trip } from '../trips'
import './FormPage.css'

const MAX_BUDGET = 99999999.99

const FIELDS = ['name', 'destination', 'start_date', 'end_date', 'timezone', 'budget'] as const
type FieldName = (typeof FIELDS)[number]
type Errors = Partial<Record<FieldName | 'form', string>>

function validate(form: HTMLFormElement, values: Record<FieldName, string>): Errors {
  const errors: Errors = {}
  if (!values.name) errors.name = 'Give the trip a name'
  if (!values.destination) errors.destination = 'Enter a destination'
  if (!values.start_date) errors.start_date = 'Choose a start date'
  if (!values.end_date) errors.end_date = 'Choose an end date'
  else if (values.end_date < values.start_date) errors.end_date = 'The trip has to end on or after its start date'
  if (!values.timezone) errors.timezone = 'Choose a time zone'

  const budget = form.elements.namedItem('budget') as HTMLInputElement
  if (!budget.validity.valid) errors.budget = 'Enter an amount from 0 to 99,999,999.99, with up to 2 decimals'
  return errors
}

export function CreateTripPage() {
  const navigate = useNavigate()
  const [startDate, setStartDate] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const values = Object.fromEntries(
      FIELDS.map((field) => [field, String(formData.get(field) ?? '').trim()]),
    ) as Record<FieldName, string>

    function showErrors(next: Errors) {
      setErrors(next)
      const firstInvalid = FIELDS.find((field) => next[field])
      if (firstInvalid) (form.elements.namedItem(firstInvalid) as HTMLElement).focus()
      return Boolean(firstInvalid)
    }

    if (showErrors(validate(form, values))) return

    setPending(true)
    try {
      const trip = await request<Trip>('/trips', 'POST', {
        ...values,
        budget: values.budget ? Number(values.budget) : null,
      })
      navigate(`/trips/${trip.id}`)
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      if (!showErrors(err.fieldErrors)) setErrors({ form: err.message })
      setPending(false)
    }
  }

  return (
    <div className="form-page">
      <Link to="/" className="back-link">
        <ChevronLeft size={16} aria-hidden />
        All trips
      </Link>
      <p className="eyebrow">New trip</p>
      <h1>Create a trip</h1>
      <p className="form-subtitle">Name it, pick the dates, and set a budget for the group.</p>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <TextField label="Trip name" name="name" maxLength={100} autoComplete="off" error={errors.name} />
        <TextField
          label="Destination"
          name="destination"
          maxLength={100}
          autoComplete="off"
          error={errors.destination}
        />
        <div className="form-row">
          <TextField
            label="Start date"
            name="start_date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            error={errors.start_date}
          />
          <TextField label="End date" name="end_date" type="date" min={startDate} error={errors.end_date} />
        </div>
        <SelectField
          label="Time zone at the destination"
          name="timezone"
          defaultValue=""
          hint="Times in the itinerary use this zone unless you pick another."
          error={errors.timezone}
        >
          <option value="" disabled>
            Choose a city
          </option>
          {groupedTimeZones.map(({ region, zones }) => (
            <optgroup key={region} label={region}>
              {zones.map(({ id, city }) => (
                <option key={id} value={id}>
                  {city}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
        <TextField
          label="Budget in shekels (optional)"
          name="budget"
          type="number"
          inputMode="decimal"
          min={0}
          max={MAX_BUDGET}
          step={0.01}
          error={errors.budget}
        />

        {errors.form && (
          <p className="form-error" role="alert">
            {errors.form}
          </p>
        )}

        <div className="form-actions">
          <Link to="/" className="button-secondary">
            Cancel
          </Link>
          <button type="submit" className="button-primary" disabled={pending}>
            {pending ? 'Creating trip…' : 'Create trip'}
          </button>
        </div>
      </form>
    </div>
  )
}
