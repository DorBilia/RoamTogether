// Local demo data. Every run deletes the previous demo trip and builds a fresh one.
// Needs the server running: node demo/setup-demo.mjs
const API = 'http://localhost:3000/api'
const TRIP_NAME = 'Rome with friends (demo)'
const PASSWORD = 'RomeDemo2027'
const ROME = 'Europe/Rome'

const MANAGER = 'demo-manager@example.com'
const MEMBERS = [
  { email: 'demo-editor@example.com', role: 'Editor' },
  { email: 'demo-viewer@example.com', role: 'Viewer' },
  { email: 'demo-friend@example.com', role: 'Viewer' },
]

async function call(method, path, { body, token, allow = [] } = {}) {
  const response = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok && !allow.includes(response.status)) {
    throw new Error(`${method} ${path}: ${response.status} ${JSON.stringify(data)}`)
  }
  return data
}

async function signIn(email) {
  const body = { email, password: PASSWORD }
  await call('POST', '/auth/signup', { body, allow: [400] })
  return (await call('POST', '/auth/login', { body })).token
}

const token = await signIn(MANAGER)
for (const { email } of MEMBERS) await signIn(email)

const trips = await call('GET', '/trips', { token })
for (const trip of trips.filter((trip) => trip.name === TRIP_NAME)) {
  await call('DELETE', `/trips/${trip.id}`, { token })
}

const trip = await call('POST', '/trips', {
  token,
  body: {
    name: TRIP_NAME,
    destination: 'Rome, Italy',
    start_date: '2027-07-15',
    end_date: '2027-07-20',
    timezone: ROME,
    budget: 12000,
  },
})
for (const body of MEMBERS) await call('POST', `/trips/${trip.id}/members`, { token, body })

const FLIGHT = 1
const ATTRACTION = 3
const MEAL = 5

const items = [
  {
    item_type_id: FLIGHT,
    title: 'Flight TLV to FCO',
    start_local: '2027-07-15T08:30',
    start_tz: 'Asia/Jerusalem',
    end_local: '2027-07-15T11:30',
    end_tz: ROME,
    price: 1450,
    currency: 'ILS',
  },
  {
    item_type_id: ATTRACTION,
    title: 'Colosseum tour',
    start_local: '2027-07-16T10:00',
    start_tz: ROME,
    end_local: '2027-07-16T12:00',
    price: 74,
    currency: 'EUR',
  },
  {
    item_type_id: MEAL,
    title: 'ארוחת ערב בטרסטוורה',
    start_local: '2027-07-16T19:30',
    start_tz: ROME,
    end_local: '2027-07-16T21:30',
    price: 120,
    currency: 'EUR',
  },
]
for (const body of items) await call('POST', `/trips/${trip.id}/items`, { token, body })

const { conflicts } = await call('GET', `/trips/${trip.id}`, { token })
if (conflicts.length) throw new Error('The demo trip should start without conflicts')

console.log(`Ready: http://localhost:5173/trips/${trip.id}`)
