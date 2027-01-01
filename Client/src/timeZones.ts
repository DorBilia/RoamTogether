interface TimeZoneGroup {
  region: string
  zones: { id: string; city: string }[]
}

function groupTimeZones() {
  const groups = new Map<string, TimeZoneGroup>()
  for (const id of Intl.supportedValuesOf('timeZone')) {
    const [region, ...rest] = id.split('/')
    if (rest.length === 0) continue

    const group = groups.get(region) ?? { region, zones: [] }
    group.zones.push({ id, city: rest.reverse().join(', ').replaceAll('_', ' ') })
    groups.set(region, group)
  }
  return [...groups.values()]
}

export const groupedTimeZones = groupTimeZones()

export function zoneCity(id: string) {
  return id.slice(id.lastIndexOf('/') + 1).replaceAll('_', ' ')
}

function zoneOffset(time: number, zone: string) {
  const local = new Date(time).toLocaleString('sv-SE', { timeZone: zone })
  return Date.parse(`${local.replace(' ', 'T')}Z`) - time
}

/** Returns undefined for a time that is skipped when the clocks move forward. */
export function localToUtc(local: string, zone: string) {
  const wallClock = Date.parse(`${local}Z`)
  const day = 86_400_000
  return [wallClock - day, wallClock + day]
    .map((time) => wallClock - zoneOffset(time, zone))
    .sort((a, b) => a - b)
    .find((utc) => utc + zoneOffset(utc, zone) === wallClock)
}
