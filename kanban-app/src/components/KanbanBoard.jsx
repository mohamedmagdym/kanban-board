// ============================================================
// KanbanBoard.jsx — Renders 4 columns in a horizontal layout
// Filters and distributes tasks to their respective columns
// ============================================================

import { useMemo } from 'react'
import useKanbanStore from '../store/useKanbanStore'
import { useTasks } from '../hooks/useTasks'
import KanbanColumn from './KanbanColumn'
import BoardSkeleton from './BoardSkeleton'
import ErrorState from './ErrorState'
import styles from './KanbanBoard.module.css'

export default function KanbanBoard() {
  const { columns, searchQuery } = useKanbanStore()
  const { data: tasks, isLoading, isError, error, refetch } = useTasks(searchQuery)

  // Group tasks by column — memoized to avoid recalculation on every render
  const tasksByColumn = useMemo(() => {
    if (!tasks) return {}

    return tasks.reduce((acc, task) => {
      const col = task.column || 'backlog'
      if (!acc[col]) acc[col] = []
      acc[col].push(task)
      return acc
    }, {})
  }, [tasks])

  if (isLoading) return <BoardSkeleton />

  if (isError) {
    return (
      <ErrorState
        message={error?.message ?? 'Failed to load tasks.'}
        onRetry={refetch}
      />
    )
  }

  const totalCount = tasks?.length ?? 0

  return (
    <section aria-label="Kanban board" className={styles.board}>
      {/* Board summary for screen readers */}
      <p className="sr-only">
        Kanban board with {totalCount} tasks across {columns.length} columns.
        {searchQuery && ` Filtered by search: "${searchQuery}".`}
      </p>

      <div className={styles.columns} role="list">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={tasksByColumn[column.id] ?? []}
          />
        ))}
      </div>
    </section>
  )
}
