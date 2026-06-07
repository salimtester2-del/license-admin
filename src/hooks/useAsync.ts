import { useState, useCallback } from "react"

interface UseAsyncState<T> {
  data: T | null
  error: Error | null
  loading: boolean
}

export function useAsync<T>(
  asyncFunction: () => Promise<T>,
  immediate = true
) {
  const [state, setState] = useState<UseAsyncState<T>>({
    data: null,
    error: null,
    loading: immediate,
  })

  const execute = useCallback(async () => {
    setState({ data: null, error: null, loading: true })
    try {
      const response = await asyncFunction()
      setState({ data: response, error: null, loading: false })
      return response
    } catch (error) {
      setState({
        data: null,
        error: error instanceof Error ? error : new Error(String(error)),
        loading: false,
      })
    }
  }, [asyncFunction])

  useState(() => {
    if (immediate) {
      execute()
    }
  })

  return { ...state, execute }
}
