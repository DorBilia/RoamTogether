import { useEffect, useState } from 'react'
import { ApiError, request } from './api'

interface Result<T> {
  path: string
  data?: T
  error?: string
}

export function useRequest<T>(path: string) {
  const [result, setResult] = useState<Result<T>>({ path })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    request<T>(path)
      .then((data) => active && setResult({ path, data }))
      .catch((err) => {
        if (!active) return
        setResult({ path, error: err instanceof ApiError ? err.message : 'Something went wrong. Try again.' })
      })
    return () => {
      active = false
    }
  }, [path, attempt])

  function retry() {
    setResult({ path })
    setAttempt((count) => count + 1)
  }

  // Unlike retry, keeps showing the current data until the new data arrives
  function reload() {
    setAttempt((count) => count + 1)
  }

  const current: Result<T> = result.path === path ? result : { path }
  return { data: current.data, error: current.error, retry, reload }
}
