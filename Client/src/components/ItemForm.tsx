import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, request, uploadFile } from '../api'
import { SelectField, TextAreaField, TextField } from './Field'
import { FilePicker } from './FilePicker'
import { PriceField } from './PriceField'
import { TimeFields } from './TimeFields'
import { focusFirstError, getInput, readForm } from '../forms'
import { FLIGHT_TYPE_ID, ITEM_TYPES, STAY_TYPE_ID } from '../itemTypes'
import { AMOUNT_ERROR } from '../money'
import { TIME_FIELDS, toTimeBody, validateTimes } from '../timeRange'
import type { Item, Trip } from '../trips'
import './FormCard.css'

const FIELDS = [
  'item_type_id',
  'title',
  'description',
  ...TIME_FIELDS,
  'price',
  'currency',
] as const
type Values = Record<(typeof FIELDS)[number], string>
type Errors = Partial<Record<keyof Values | 'form', string>>

const isFlight = (typeId: string) => Number(typeId) === FLIGHT_TYPE_ID

function toItemBody(values: Values) {
  return {
    item_type_id: Number(values.item_type_id),
    title: values.title,
    description: values.description || null,
    ...toTimeBody(values),
    price: values.price ? Number(values.price) : null,
    currency: values.price ? values.currency : null,
  }
}

function validate(form: HTMLFormElement, values: Values): Errors {
  const errors: Errors = validateTimes(form, values, isFlight(values.item_type_id))
  if (!values.item_type_id) errors.item_type_id = 'Choose an item type'
  if (!values.title) errors.title = 'Give the item a title'
  if (!getInput(form, 'price').validity.valid) errors.price = AMOUNT_ERROR
  return errors
}

export function ItemForm({ trip, item }: { trip: Trip; item?: Item }) {
  const navigate = useNavigate()
  const [typeId, setTypeId] = useState(String(item?.item_type_id ?? ''))
  const [savedFiles, setSavedFiles] = useState(item?.files ?? [])
  const [files, setFiles] = useState<File[]>([])
  const [savedId, setSavedId] = useState(item?.id)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  // After a failed upload the item already exists, so saving again updates it
  async function saveItem(values: Values) {
    const path = `/trips/${trip.id}/items`
    const body = toItemBody(values)
    const { item: saved } = savedId
      ? await request<{ item: Item }>(`${path}/${savedId}`, 'PUT', body)
      : await request<{ item: Item }>(path, 'POST', body)
    setSavedId(saved.id)
    return saved.id
  }

  async function deleteRemovedFiles() {
    const removed = item?.files.filter((file) => !savedFiles.includes(file)) ?? []
    for (const file of removed) {
      try {
        await request(`/files/${file.id}`, 'DELETE')
      } catch (err) {
        // A 404 means an earlier attempt already deleted it
        if (!(err instanceof ApiError && err.status === 404)) throw err
      }
    }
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
      await deleteRemovedFiles()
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
      <TextField label="Title" name="title" maxLength={100} autoComplete="off" defaultValue={item?.title} error={errors.title} />
      <TextAreaField label="Description (optional)" name="description" rows={3} defaultValue={item?.description ?? ''} error={errors.description} />

      <TimeFields trip={trip} item={item} flight={isFlight(typeId)} errors={errors} />
      <PriceField
        label="Price (optional)"
        defaultPrice={item?.price}
        defaultCurrency={item?.currency}
        error={errors.price}
      />
      <FilePicker files={files} onChange={setFiles} savedFiles={savedFiles} onSavedChange={setSavedFiles} />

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
          {pending ? 'Saving…' : item ? 'Save changes' : 'Save item'}
        </button>
      </div>
    </form>
  )
}
