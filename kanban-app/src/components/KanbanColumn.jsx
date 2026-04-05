// ============================================================
// KanbanColumn.jsx — Single column with droppable + pagination
// ============================================================

import { useCallback } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus, ChevronDown } from 'lucide-react'
import useKanbanStore from '../store/useKanbanStore'
import TaskCard from './TaskCard'
import styles from './KanbanColumn.module.css'

export default function KanbanColumn({ column, tasks }) {
  const { columnPages, itemsPerPage, loadMoreInColumn, openCreateModal } = useKanbanStore()

  const currentPage = columnPages[column.id] ?? 1
  const visibleTasks = tasks.slice(0, currentPage * itemsPerPage)
  const hasMore = tasks.length > visibleTasks.length
  const hiddenCount = tasks.length - visibleTasks.length

  // Make column a drop target
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { column: column.id },
  })

  const handleLoadMore = useCallback(() => {
    loadMoreInColumn(column.id)
  }, [loadMoreInColumn, column.id])

  const taskIds = visibleTasks.map((t) => t.id)

  return (
    <article
      className={styles.column}
      role="listitem"
      aria-label={`${column.label} column with ${tasks.length} tasks`}
    >
      {/* Column header */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <span
            className={styles.dot}
            style={{ background: column.color }}
            aria-hidden="true"
          />
          <h2 className={styles.title}>{column.label}</h2>
          <span
            className={styles.count}
            style={{
              background: column.dimColor,
              color: column.color,
            }}
            aria-label={`${tasks.length} tasks`}
          >
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => openCreateModal(column.id)}
          className={styles.addBtn}
          aria-label={`Add task to ${column.label}`}
          type="button"
        >
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </header>

      {/* Accent line */}
      <div
        className={styles.accentLine}
        style={{ background: column.color }}
        aria-hidden="true"
      />

      {/* Droppable task list */}
      <div
        ref={setNodeRef}
        className={`${styles.taskList} ${isOver ? styles.isOver : ''}`}
        role="list"
        aria-label={`Tasks in ${column.label}`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {visibleTasks.length === 0 ? (
            <EmptyColumn column={column} isOver={isOver} />
          ) : (
            visibleTasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))
          )}
        </SortableContext>
      </div>

      {/* Load more / pagination */}
      {hasMore && (
        <button
          onClick={handleLoadMore}
          className={styles.loadMoreBtn}
          type="button"
          aria-label={`Load ${Math.min(hiddenCount, itemsPerPage)} more tasks in ${column.label}`}
        >
          <ChevronDown size={14} aria-hidden="true" />
          <span>
            Show {Math.min(hiddenCount, itemsPerPage)} more
            <span className={styles.loadMoreCount}> ({hiddenCount} remaining)</span>
          </span>
        </button>
      )}

      {/* Add task shortcut at bottom */}
      <button
        onClick={() => openCreateModal(column.id)}
        className={styles.addTaskBtn}
        type="button"
        aria-label={`Add task to ${column.label}`}
      >
        <Plus size={14} aria-hidden="true" />
        Add task
      </button>
    </article>
  )
}

function EmptyColumn({ column, isOver }) {
  return (
    <div
      className={`${styles.empty} ${isOver ? styles.emptyOver : ''}`}
      aria-label={`No tasks in ${column.label}. Drop tasks here.`}
      role="status"
    >
      <div
        className={styles.emptyIcon}
        style={{ borderColor: isOver ? column.color : undefined }}
        aria-hidden="true"
      >
        {isOver ? '↓' : '·'}
      </div>
      <p>{isOver ? 'Drop here' : 'No tasks'}</p>
    </div>
  )
}
