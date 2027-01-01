const dayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

// Local times arrive without a zone, so they are read and shown as UTC to keep them unchanged
export const formatDay = (local: string) => dayFormat.format(new Date(`${local}Z`))
export const formatTime = (local: string) => local.slice(11, 16)
export const dateOf = (local: string) => local.slice(0, 10)
