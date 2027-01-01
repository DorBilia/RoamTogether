import { ChevronLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, request } from '../api'
import { TextField } from '../components/Field'
import { TimeZoneField } from '../components/TimeZoneField'
import { focusFirstError, getInput, readForm } from '../forms'
import { AMOUNT_ERROR, AMOUNT_INPUT } from '../money'
import type { Trip } from '../trips'
import '../components/FormCard.css'
import '../components/TripScreen.css'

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

  if (!getInput(form, 'budget').validity.valid) errors.budget = AMOUNT_ERROR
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
    const values = readForm(form, FIELDS)
    const invalid = validate(form, values)
    setErrors(invalid)
    if (focusFirstError(form, FIELDS, invalid)) return

    setPending(true)
    try {
      const trip = await request<Trip>('/trips', 'POST', {
        ...values,
        budget: values.budget ? Number(values.budget) : null,
      })
      navigate(`/trips/${trip.id}`)
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setErrors(focusFirstError(form, FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
      setPending(false)
    }
  }

  return (
    <div className="trip-screen trip-screen-narrow">
      <Link to="/" className="back-link">
        <ChevronLeft size={16} aria-hidden />
        All trips
      </Link>
      <div className="screen-heading">
        <div>
          <p className="eyebrow">New trip</p>
          <h1>Create a trip</h1>
          <p className="form-subtitle">Name it, pick the dates, and set a budget for the group.</p>
        </div>
      </div>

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
        <TimeZoneField
          label="Time zone at the destination"
          name="timezone"
          hint="Times in the itinerary use this zone unless you pick another."
          error={errors.timezone}
        />
        <TextField
          label="Budget in shekels (optional)"
          name="budget"
          {...AMOUNT_INPUT}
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
