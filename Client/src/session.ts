import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'session'

export interface Session {
  token: string
  id: number
  email: string
}

const listeners = new Set<() => void>()
let session = readSession()

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}

function update(next: Session | null) {
  session = next
  listeners.forEach((listener) => listener())
}

// Keeps other open tabs in sync on login and logout
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    update(readSession())
  }
})

export function getSession() {
  return session
}

export function startSession(next: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  update(next)
}

export function endSession() {
  localStorage.removeItem(STORAGE_KEY)
  update(null)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSession() {
  return useSyncExternalStore(subscribe, getSession)
}
