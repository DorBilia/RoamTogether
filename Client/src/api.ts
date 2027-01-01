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

async function send(path: string, method: string, body?: unknown): Promise<Response> {
  const token = getSession()?.token
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`/api${path}`, { method, headers, body: isFormData ? body : JSON.stringify(body) })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
  }

  if (response.ok) {
    return response
  }

  if (response.status === 401 && token) {
    endSession()
  }
  const error: ErrorBody | null = await response.json().catch(() => null)
  if (response.status >= 500 && !(response.status === 503 && error?.error)) {
    throw new ApiError(response.status, 'The server is not responding. Try again in a moment.')
  }
  throw new ApiError(response.status, error?.error ?? 'The request failed. Try again.', error?.details)
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await send(path, method, body)
  return response.status === 204 ? (undefined as T) : response.json()
}

export async function uploadFile(itemId: number, file: File) {
  const body = new FormData()
  body.set('file', file)
  await send(`/items/${itemId}/files`, 'POST', body)
}

// A plain link can't send the login token
export async function downloadFile(id: number, name: string) {
  const response = await send(`/files/${id}`, 'GET')
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export async function login(email: string, password: string) {
  startSession(await request<Session>('/auth/login', 'POST', { email, password }))
}

export async function signup(email: string, password: string) {
  await request('/auth/signup', 'POST', { email, password })
  await login(email, password)
}
