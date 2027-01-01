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
