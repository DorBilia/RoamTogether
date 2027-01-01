export type Role = 'Admin' | 'Editor' | 'Viewer'

export interface Trip {
  id: number
  name: string
  destination: string
  start_date: string
  end_date: string
  budget: number | null
  timezone: string
  role: Role
}

export interface TripSummary extends Trip {
  member_count: number
}

export const ROLE_LABELS: Record<Role, string> = {
  Admin: 'Manager',
  Editor: 'Editor',
  Viewer: 'Viewer',
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const shekelFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'ILS',
  trailingZeroDisplay: 'stripIfInteger',
})

export function formatDateRange(start: string, end: string) {
  return dateFormat.formatRange(new Date(start), new Date(end))
}

export function formatShekels(amount: number) {
  return shekelFormat.format(amount)
}
