import { groupedTimeZones, zoneCity } from '../timeZones'
import { SelectField } from './Field'

interface TimeZoneFieldProps {
  label: string
  name: string
  defaultValue?: string
  suggested?: string[]
  hint?: string
  error?: string
}

export function TimeZoneField({ defaultValue = '', suggested = [], ...field }: TimeZoneFieldProps) {
  return (
    <SelectField {...field} defaultValue={defaultValue}>
      <option value="" disabled>
        Choose a city
      </option>
      {suggested.length > 0 && (
        <optgroup label="Suggested">
          {suggested.map((id) => (
            <option key={id} value={id}>
              {zoneCity(id)}
            </option>
          ))}
        </optgroup>
      )}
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
  )
}
