// ============================================================
// ErrorState.jsx — Friendly error display with retry button
// ============================================================

import { AlertTriangle, RefreshCw } from 'lucide-react'
import styles from './ErrorState.module.css'

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      className={styles.container}
      role="alert"
      aria-live="assertive"
    >
      <div className={styles.iconWrap} aria-hidden="true">
        <AlertTriangle size={28} />
      </div>

      <h2 className={styles.title}>Failed to load tasks</h2>

      <p className={styles.message}>
        {message || 'Something went wrong. Make sure the mock API is running.'}
      </p>

      <code className={styles.hint}>
        npm run mock-api
      </code>

      {onRetry && (
        <button
          onClick={onRetry}
          className={styles.retryBtn}
          type="button"
          aria-label="Retry loading tasks"
        >
          <RefreshCw size={14} aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  )
}
