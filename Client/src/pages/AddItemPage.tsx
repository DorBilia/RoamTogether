import { ChevronLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError, request, uploadFile } from '../api'
import { SelectField, TextAreaField, TextField } from '../components/Field'
import { FilePicker } from '../components/FilePicker'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { PriceField } from '../components/PriceField'
import { TimeZoneField } from '../components/TimeZoneField'
import { focusFirstError, getInput, readForm } from '../forms'
import { FLIGHT_TYPE_ID, ITEM_TYPES, STAY_TYPE_ID } from '../itemTypes'
import { AMOUNT_ERROR } from '../money'
import { localToUtc } from '../timeZones'
import type { Item, Trip, TripDetails } from '../trips'
import { useRequest } from '../useRequest'
import './FormPage.css'

const FIELDS = [
  'item_type_id',
  'title',
  'description',
  'start_date',
  'start_time',
  'start_tz',
  'end_date',
  'end_time',
  'end_tz',
  'price',
  'currency',
] as const
type Values = Record<(typeof FIELDS)[number], string>
type Errors = Partial<Record<keyof Values | 'form', string>>

const SKIPPED_TIME_ERROR = "This time doesn't exist on that date, because the clocks move forward"

const isFlight = (typeId: string) => Number(typeId) === FLIGHT_TYPE_ID

function toItemBody(values: Values) {
  return {
    item_type_id: Number(values.item_type_id),
    title: values.title,
    description: values.description || null,
    start_local: `${values.start_date}T${values.start_time}`,
    start_tz: values.start_tz,
    end_local: values.end_time ? `${values.end_date}T${values.end_time}` : null,
    end_tz: values.end_tz || values.start_tz,
    price: values.price ? Number(values.price) : null,
    currency: values.price ? values.currency : null,
  }
}

function validate(form: HTMLFormElement, values: Values): Errors {
  const flight = isFlight(values.item_type_id)
  const errors: Errors = {}
  if (!values.item_type_id) errors.item_type_id = 'Choose an item type'
  if (!values.title) errors.title = 'Give the item a title'
  if (!values.start_date) errors.start_date = 'Choose a date'
  if (!values.start_time) errors.start_time = 'Enter a time'
  if (!values.start_tz) errors.start_tz = 'Choose a time zone'
  if (!values.end_time) {
    if (flight) errors.end_time = 'Enter the landing time'
    else if (getInput(form, 'end_time').validity.badInput) errors.end_time = 'Enter the full time'
    else if (values.end_date !== values.start_date) errors.end_time = 'Enter an end time'
  }
  if (flight && !values.end_tz) errors.end_tz = 'Choose a time zone'
  if (!getInput(form, 'price').validity.valid) errors.price = AMOUNT_ERROR

  if (errors.start_date || errors.start_time || errors.start_tz || errors.end_time || errors.end_tz) return errors

  const { start_local, start_tz, end_local, end_tz } = toItemBody(values)
  const start = localToUtc(start_local, start_tz)
  const end = end_local ? localToUtc(end_local, end_tz) : start
  if (start === undefined) errors.start_time = SKIPPED_TIME_ERROR
  else if (end === undefined) errors.end_time = SKIPPED_TIME_ERROR
  else if (end < start) {
    errors.end_time = flight
      ? 'The flight lands before it departs. Check the times and time zones'
      : "The item can't end before it starts"
  }
  return errors
}

function AddItemForm({ trip }: { trip: Trip }) {
  const navigate = useNavigate()
  const [typeId, setTypeId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [savedId, setSavedId] = useState<number>()
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  const flight = isFlight(typeId)
  const suggestedZones = [...new Set([trip.timezone, Intl.DateTimeFormat().resolvedOptions().timeZone])]

  // After a failed upload the item already exists, so saving again updates it
  async function saveItem(values: Values) {
    const path = `/trips/${trip.id}/items`
    const body = toItemBody(values)
    const { item } = savedId
      ? await request<{ item: Item }>(`${path}/${savedId}`, 'PUT', body)
      : await request<{ item: Item }>(path, 'POST', body)
    setSavedId(item.id)
    return item.id
  }

  async function uploadFiles(itemId: number) {
    for (const [index, file] of files.entries()) {
      try {
        await uploadFile(itemId, file)
      } catch (err) {
        if (!(err instanceof ApiError)) throw err
        setFiles(files.slice(index))
        setErrors({
          form: `The item was saved, but “${file.name}” didn't upload. ${err.message} You can save again, or remove the file.`,
        })
        return false
      }
    }
    return true
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = readForm(form, FIELDS)
    const invalid = validate(form, values)
    setErrors(invalid)
    if (focusFirstError(form, FIELDS, invalid)) return

    setPending(true)
    try {
      const itemId = await saveItem(values)
      if (await uploadFiles(itemId)) {
        navigate(`/trips/${trip.id}#item-${itemId}`)
        return
      }
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setErrors(focusFirstError(form, FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
    }
    setPending(false)
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <SelectField
        label="Item type"
        name="item_type_id"
        value={typeId}
        onChange={(event) => {
          setTypeId(event.target.value)
          setErrors({})
        }}
        hint={
          Number(typeId) === STAY_TYPE_ID
            ? 'Add just the check-in. A whole stay would overlap with everything you plan during it.'
            : undefined
        }
        error={errors.item_type_id}
      >
        <option value="" disabled>
          Choose a type
        </option>
        {Object.entries(ITEM_TYPES).map(([id, { label }]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextField label="Title" name="title" maxLength={100} autoComplete="off" error={errors.title} />
      <TextAreaField label="Description (optional)" name="description" rows={3} error={errors.description} />

      <div className="form-row">
        <TextField
          label={flight ? 'Departure date' : 'Start date'}
          name="start_date"
          type="date"
          min={trip.start_date}
          max={trip.end_date}
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          error={errors.start_date}
        />
        <TextField
          label={flight ? 'Departure time' : 'Start time'}
          name="start_time"
          type="time"
          error={errors.start_time}
        />
      </div>
      {flight && (
        <TimeZoneField
          key="departure"
          label="Departure time zone"
          name="start_tz"
          suggested={suggestedZones}
          error={errors.start_tz}
        />
      )}
      <div className="form-row">
        <TextField
          label={flight ? 'Landing date' : 'End date'}
          name="end_date"
          type="date"
          min={startDate}
          value={endDate || startDate}
          onChange={(event) => setEndDate(event.target.value)}
          error={errors.end_date}
        />
        <TextField
          label={flight ? 'Landing time' : 'End time (optional)'}
          name="end_time"
          type="time"
          error={errors.end_time}
        />
      </div>
      {flight ? (
        <TimeZoneField
          key="landing"
          label="Landing time zone"
          name="end_tz"
          suggested={suggestedZones}
          error={errors.end_tz}
        />
      ) : (
        <TimeZoneField
          key="single"
          label="Time zone"
          name="start_tz"
          defaultValue={trip.timezone}
          suggested={suggestedZones}
          error={errors.start_tz}
        />
      )}

      <PriceField label="Price (optional)" error={errors.price} />
      <FilePicker files={files} onChange={setFiles} />

      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}

      <div className="form-actions">
        <Link to={`/trips/${trip.id}`} className="button-secondary">
          Cancel
        </Link>
        <button type="submit" className="button-primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save item'}
        </button>
      </div>
    </form>
  )
}

export function AddItemPage() {
  const { tripId } = useParams()
  const { data: trip, error, retry } = useRequest<TripDetails>(`/trips/${tripId}`)

  return (
    <div className="form-page">
      <Link to={`/trips/${tripId}`} className="back-link">
        <ChevronLeft size={16} aria-hidden />
        Back
      </Link>
      {error && <ErrorNotice message={error} onRetry={retry} />}
      {!trip && !error && <Loading>Loading the trip…</Loading>}
      {trip?.role === 'Viewer' && (
        <Notice title="You can only view this trip">
          <p>Ask a manager or an editor to add items, or to change your role.</p>
        </Notice>
      )}
      {trip && trip.role !== 'Viewer' && (
        <>
          <p className="eyebrow">{trip.name}</p>
          <h1>Add itinerary item</h1>
          <p className="form-subtitle">Add an activity, booking, meal, or any detail your crew should know.</p>
          <AddItemForm trip={trip} />
        </>
      )}
    </div>
  )
}
