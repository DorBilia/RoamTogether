import { useState } from 'react'
import type { TimeErrors } from '../timeRange'
import type { Trip } from '../trips'
import { TextField } from './Field'
import { TimeZoneField } from './TimeZoneField'

interface TimeFieldsProps {
  trip: Trip
  flight?: boolean
  errors: TimeErrors
}

export function TimeFields({ trip, flight = false, errors }: TimeFieldsProps) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const suggestedZones = [...new Set([trip.timezone, Intl.DateTimeFormat().resolvedOptions().timeZone])]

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
    </>
  )
}
