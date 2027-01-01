import { useState } from 'react'
import { dateOf, formatTime } from '../localTime'
import type { TimeErrors } from '../timeRange'
import type { Item, Trip } from '../trips'
import { TextField } from './Field'
import { TimeZoneField } from './TimeZoneField'

interface TimeFieldsProps {
  trip: Trip
  item?: Item
  flight?: boolean
  errors: TimeErrors
}

export function TimeFields({ trip, item, flight = false, errors }: TimeFieldsProps) {
  const hasEnd = item && item.end_utc !== item.start_utc
  const [startDate, setStartDate] = useState(item ? dateOf(item.start_local) : '')
  const [endDate, setEndDate] = useState(hasEnd ? dateOf(item.end_local) : '')
  const suggestedZones = [
    ...new Set([
      trip.timezone,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(item ? [item.start_tz, item.end_tz] : []),
    ]),
  ]

  return (
    <>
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
          defaultValue={item && formatTime(item.start_local)}
          error={errors.start_time}
        />
      </div>
      {flight && (
        <TimeZoneField
          key="departure"
          label="Departure time zone"
          name="start_tz"
          defaultValue={item?.start_tz}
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
          defaultValue={hasEnd ? formatTime(item.end_local) : undefined}
          error={errors.end_time}
        />
      </div>
      {flight ? (
        <TimeZoneField
          key="landing"
          label="Landing time zone"
          name="end_tz"
          defaultValue={item?.end_tz}
          suggested={suggestedZones}
          error={errors.end_tz}
        />
      ) : (
        <TimeZoneField
          key="single"
          label="Time zone"
          name="start_tz"
          defaultValue={item?.start_tz ?? trip.timezone}
          suggested={suggestedZones}
          error={errors.start_tz}
        />
      )}
    </>
  )
}
