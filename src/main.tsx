import React from 'react'
import ReactDOM from 'react-dom/client'
import { AppProviders } from '@/providers/AppProviders'
import App from './App'
import './styles/global.css'

const root = document.getElementById('root')!
const app = (
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>
)

// The production HTML is prerendered (hydrate); the dev server ships it empty.
if (root.firstElementChild) {
  ReactDOM.hydrateRoot(root, app)
} else {
  ReactDOM.createRoot(root).render(app)
}
