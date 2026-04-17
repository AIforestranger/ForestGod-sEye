import { useState, useEffect, useCallback } from 'react'

export function useQuery<T>(
  queryKey: string,
  fetcher: () => Promise<T>,
  options: { enabled?: boolean; initialData?: T } = {}
) {
  const { enabled = true, initialData } = options
  const [data, setData] = useState<T | null>(initialData ?? null)
  const [isLoading, setIsLoading] = useState<boolean>(enabled)
  const [error, setError] = useState<Error | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    if (enabled) {
      refetch()
    }
  }, [enabled, refetch])

  return { data, isLoading, error, refetch }
}

export function useMutation<TVariables, TData>(
  mutationFn: (vars: TVariables) => Promise<TData>,
  options: { onSuccess?: (data: TData) => void; onError?: (error: Error) => void } = {}
) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mutate = async (variables: TVariables) => {
    setIsPending(true)
    setError(null)
    try {
      const data = await mutationFn(variables)
      options.onSuccess?.(data)
      return data
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Mutation failed')
      setError(e)
      options.onError?.(e)
      throw e
    } finally {
      setIsPending(false)
    }
  }

  return { mutate, isPending, error }
}
