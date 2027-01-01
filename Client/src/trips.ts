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

export interface Item {
  id: number
  item_type_id: number
  title: string
  description: string | null
  start_utc: string
  end_utc: string
  start_local: string
  start_tz: string
  end_local: string
  end_tz: string
  price: number | null
  currency: string | null
  files: { id: number; name: string }[]
}

export interface Conflict {
  item_ids: [number, number]
  overlap_minutes: number
}

export interface TripDetails extends Trip {
  items: Item[]
  conflicts: Conflict[]
}

export interface Member {
  userId: number
  email: string
  role: Role
}

export interface BudgetSummary {
  budget: number | null
  total: number
  remaining: number | null
  percent: number | null
  status: 'ok' | 'warning' | 'over' | null
}

export interface Expense {
  id: number
  item_type_id: number
  item_id: number | null
  amount: number
  currency: string
  amount_ils: number
  description: string | null
}

export interface ExpenseReport extends BudgetSummary {
  expenses: Expense[]
  categories: { item_type_id: number; total: number }[]
}

export interface Proposal {
  id: number
  created_by: number
  title: string
  start_local: string
  end_local: string
  start_tz: string
  est_price: number | null
  currency: string | null
  status: 'open' | 'passed' | 'approved'
  votes_for: number
  votes_against: number
  votes_needed: number
  my_vote: 1 | -1 | null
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

export function formatDateRange(start: string, end: string) {
  return dateFormat.formatRange(new Date(start), new Date(end))
}

export function formatTravelers(count: number) {
  return count === 1 ? '1 traveler' : `${count} travelers`
}

export function countDays(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1
}
