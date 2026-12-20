import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { BrowserRouter, StaticRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { startLenis } from '@/lib/lenis'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
})

interface AppProvidersProps {
  children: ReactNode
  /** Set only by the build-time prerender, where there is no browser history. */
  serverLocation?: string | undefined
}

export function AppProviders({ children, serverLocation }: AppProvidersProps) {
  useEffect(() => {
    startLenis()
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      {serverLocation === undefined ? (
        <BrowserRouter>{children}</BrowserRouter>
      ) : (
        <StaticRouter location={serverLocation}>{children}</StaticRouter>
      )}
    </QueryClientProvider>
  )
}
