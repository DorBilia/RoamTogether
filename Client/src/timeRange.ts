import { getInput } from './forms'
import { localToUtc } from './timeZones'

export const TIME_FIELDS = ['start_date', 'start_time', 'start_tz', 'end_date', 'end_time', 'end_tz'] as const
type TimeField = (typeof TIME_FIELDS)[number]
export type TimeValues = Record<TimeField, string>
export type TimeErrors = Partial<Record<TimeField, string>>

const SKIPPED_TIME_ERROR = "This time doesn't exist on that date, because the clocks move forward"

export function toTimeBody(values: TimeValues) {
  return {
    start_local: `${values.start_date}T${values.start_time}`,
    start_tz: values.start_tz,
    end_local: values.end_time ? `${values.end_date}T${values.end_time}` : null,
    end_tz: values.end_tz || values.start_tz,
  }
}

export function validateTimes(form: HTMLFormElement, values: TimeValues, flight = false): TimeErrors {
  const errors: TimeErrors = {}
  if (!values.start_date) errors.start_date = 'Choose a date'
  if (!values.start_time) errors.start_time = 'Enter a time'
  if (!values.start_tz) errors.start_tz = 'Choose a time zone'
  if (!values.end_time) {
    if (flight) errors.end_time = 'Enter the landing time'
    else if (getInput(form, 'end_time').validity.badInput) errors.end_time = 'Enter the full time'
    else if (values.end_date !== values.start_date) errors.end_time = 'Enter an end time'
  }
  if (flight && !values.end_tz) errors.end_tz = 'Choose a time zone'
  if (Object.keys(errors).length > 0) return errors

  const { start_local, start_tz, end_local, end_tz } = toTimeBody(values)
  const start = localToUtc(start_local, start_tz)
  const end = end_local ? localToUtc(end_local, end_tz) : start
  if (start === undefined) return { start_time: SKIPPED_TIME_ERROR }
  if (end === undefined) return { end_time: SKIPPED_TIME_ERROR }
  if (end < start) {
    return {
      end_time: flight
        ? 'The flight lands before it departs. Check the times and time zones'
        : "The end can't be before the start",
    }
  }
  return {}
}
