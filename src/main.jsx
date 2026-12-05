import React from 'react'
import ReactDOM from 'react-dom/client'
import { DashboardProvider } from './context/DashboardContext'
import ErrorBoundary from './components/ErrorBoundary'
import App from './App'
import migrateLegacyStorage from './migrateLegacyStorage'
import './App.css'

// Carry over data saved by the pre-React dashboard before hooks read storage.
migrateLegacyStorage();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Outside the provider on purpose: a failing store or a failing render both end up here. */}
    <ErrorBoundary>
      <DashboardProvider>
        <App />
      </DashboardProvider>
    </ErrorBoundary>
  </React.StrictMode>
)

// Register PWA service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration failed silently (e.g. file:// protocol)
    });
  });
}
