import { BedDouble, Bus, CalendarDays, Plane, Ticket, Utensils, type LucideIcon } from 'lucide-react'

export const FLIGHT_TYPE_ID = 1
export const STAY_TYPE_ID = 2

export const ITEM_TYPES: Record<number, { label: string; icon: LucideIcon }> = {
  [FLIGHT_TYPE_ID]: { label: 'Flight', icon: Plane },
  [STAY_TYPE_ID]: { label: 'Stay', icon: BedDouble },
  3: { label: 'Attraction', icon: Ticket },
  4: { label: 'Transport', icon: Bus },
  5: { label: 'Meal', icon: Utensils },
}

export function getItemType(id: number) {
  return ITEM_TYPES[id] ?? { label: 'Other', icon: CalendarDays }
}
