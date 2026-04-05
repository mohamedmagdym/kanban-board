// ============================================================
// BoardSkeleton.jsx — Shimmer loading state for the board
// ============================================================

import styles from './BoardSkeleton.module.css'

function CardSkeleton({ width = '100%' }) {
  return (
    <div className={styles.cardSkeleton} aria-hidden="true">
      <div className={`skeleton ${styles.skLine}`} style={{ width: '40%', height: 10 }} />
      <div className={`skeleton ${styles.skLine}`} style={{ width, height: 14, marginTop: 6 }} />
      <div className={`skeleton ${styles.skLine}`} style={{ width: '80%', height: 12, marginTop: 4 }} />
      <div className={`skeleton ${styles.skLine}`} style={{ width: '60%', height: 12 }} />
    </div>
  )
}

function ColumnSkeleton({ cardCount = 3 }) {
  return (
    <div className={styles.column} aria-hidden="true">
      {/* Column header */}
      <div className={styles.colHeader}>
        <div className={styles.headerLeft}>
          <div className={`skeleton ${styles.dot}`} />
          <div className={`skeleton ${styles.skLine}`} style={{ width: 80, height: 12 }} />
          <div className={`skeleton ${styles.badge}`} />
        </div>
      </div>
      <div className={styles.accentLine} />
      {/* Cards */}
      <div className={styles.cards}>
        {Array.from({ length: cardCount }).map((_, i) => (
          <CardSkeleton key={i} width={i % 2 === 0 ? '90%' : '75%'} />
        ))}
      </div>
    </div>
  )
}

export default function BoardSkeleton() {
  return (
    <div
      className={styles.board}
      role="status"
      aria-label="Loading tasks…"
      aria-live="polite"
    >
      <span className="sr-only">Loading board…</span>
      <ColumnSkeleton cardCount={5} />
      <ColumnSkeleton cardCount={2} />
      <ColumnSkeleton cardCount={2} />
      <ColumnSkeleton cardCount={1} />
    </div>
  )
}
