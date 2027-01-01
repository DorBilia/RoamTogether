import { endSession, getSession, startSession, type Session } from './session'

interface ErrorBody {
  error?: string
  details?: { path: (string | number)[]; message: string }[]
}

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>

  constructor(status: number, message: string, details: ErrorBody['details'] = []) {
    super(message)
    this.status = status
    this.fieldErrors = Object.fromEntries(
      details.map(({ path, message }) => [String(path[0]), message]),
    )
  }
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getSession()?.token
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`/api${path}`, { method, headers, body: JSON.stringify(body) })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
  }

  if (response.status === 204) {
    return undefined as T
  }

  const data = await response.json().catch(() => null)
  if (response.ok) {
    return data as T
  }

  if (response.status === 401 && token) {
    endSession()
  }
  if (response.status >= 500) {
    throw new ApiError(response.status, 'The server is not responding. Try again in a moment.')
  }
  const error = data as ErrorBody | null
  throw new ApiError(response.status, error?.error ?? 'The request failed. Try again.', error?.details)
}

export async function login(email: string, password: string) {
  startSession(await request<Session>('/auth/login', 'POST', { email, password }))
}

export async function signup(email: string, password: string) {
  await request('/auth/signup', 'POST', { email, password })
  await login(email, password)
}
