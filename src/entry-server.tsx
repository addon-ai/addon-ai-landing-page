import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { AppProviders } from '@/providers/AppProviders'
import App from './App'

/** Build-time prerender of the single route, so crawlers get the real content. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <AppProviders serverLocation="/">
        <App />
      </AppProviders>
    </StrictMode>,
  )
}
