import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, request } from '../api'
import { focusFirstError, getInput, readForm } from '../forms'
import { AMOUNT_ERROR, AMOUNT_INPUT } from '../money'
import type { Trip } from '../trips'
import { TextField } from './Field'
import './FormCard.css'
import { TimeZoneField } from './TimeZoneField'

const FIELDS = ['name', 'destination', 'start_date', 'end_date', 'timezone', 'budget'] as const
type Values = Record<(typeof FIELDS)[number], string>
type Errors = Partial<Record<keyof Values | 'form', string>>

function validate(form: HTMLFormElement, values: Values): Errors {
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

interface TripFormProps {
  trip?: Trip
  cancelTo: string
  onSaved: (trip: Trip) => void
}

export function TripForm({ trip, cancelTo, onSaved }: TripFormProps) {
  const [startDate, setStartDate] = useState(trip?.start_date ?? '')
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
    const body = { ...values, budget: values.budget ? Number(values.budget) : null }
    try {
      onSaved(
        trip ? await request<Trip>(`/trips/${trip.id}`, 'PUT', body) : await request<Trip>('/trips', 'POST', body),
      )
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setErrors(focusFirstError(form, FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
      setPending(false)
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <TextField
        label="Trip name"
        name="name"
        maxLength={100}
        autoComplete="off"
        defaultValue={trip?.name}
        error={errors.name}
      />
      <TextField
        label="Destination"
        name="destination"
        maxLength={100}
        autoComplete="off"
        defaultValue={trip?.destination}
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
        <TextField
          label="End date"
          name="end_date"
          type="date"
          min={startDate}
          defaultValue={trip?.end_date}
          error={errors.end_date}
        />
      </div>
      <TimeZoneField
        label="Time zone at the destination"
        name="timezone"
        defaultValue={trip?.timezone}
        suggested={trip && [trip.timezone]}
        hint="Times in the itinerary use this zone unless you pick another."
        error={errors.timezone}
      />
      <TextField
        label="Budget in shekels (optional)"
        name="budget"
        {...AMOUNT_INPUT}
        defaultValue={trip?.budget ?? ''}
        error={errors.budget}
      />

      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}

      <div className="form-actions">
        <Link to={cancelTo} className="button-secondary">
          Cancel
        </Link>
        <button type="submit" className="button-primary" disabled={pending}>
          {trip ? 'Save changes' : 'Create trip'}
        </button>
      </div>
    </form>
  )
}
