// ============================================================
// TaskCard.jsx — Individual task card with drag support
// ============================================================

import { useCallback, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Pencil, Trash2, GripVertical } from 'lucide-react'
import useKanbanStore from '../store/useKanbanStore'
import styles from './TaskCard.module.css'

const PRIORITY_CONFIG = {
  high: { label: 'High', color: 'var(--priority-high)' },
  medium: { label: 'Medium', color: 'var(--priority-medium)' },
  low: { label: 'Low', color: 'var(--priority-low)' },
}

export default function TaskCard({ task, index, isDragOverlay }) {
  const { openEditModal, openDeleteConfirm } = useKanbanStore()
  const [isHovered, setIsHovered] = useState(false)

  // DnD Sortable hook
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { task, column: task.column },
    disabled: isDragOverlay,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const priority = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.medium

  // Format date
  const formattedDate = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null

  const handleEdit = useCallback(
    (e) => {
      e.stopPropagation()
      openEditModal(task)
    },
    [openEditModal, task]
  )

  const handleDelete = useCallback(
    (e) => {
      e.stopPropagation()
      openDeleteConfirm(task.id, task.title)
    },
    [openDeleteConfirm, task.id, task.title]
  )

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`
        ${styles.card}
        ${isDragging ? styles.dragging : ''}
        ${isDragOverlay ? styles.overlay : ''}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`Task: ${task.title}. Priority: ${priority.label}.`}
      role="listitem"
      // Animate in with staggered delay based on index
      style={{
        ...style,
        animationDelay: isDragOverlay ? '0ms' : `${Math.min(index * 50, 300)}ms`,
      }}
    >
      {/* Drag handle */}
      <button
        className={`${styles.dragHandle} ${isHovered || isDragOverlay ? styles.dragHandleVisible : ''}`}
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        tabIndex={0}
        type="button"
      >
        <GripVertical size={13} />
      </button>

      {/* Card body */}
      <div className={styles.body}>
        {/* Priority indicator */}
        <div className={styles.meta}>
          <span
            className={styles.priority}
            style={{
              color: priority.color,
              background: `${priority.color}18`,
            }}
            aria-label={`Priority: ${priority.label}`}
          >
            <span className={styles.priorityDot} style={{ background: priority.color }} />
            {priority.label}
          </span>

          {formattedDate && (
            <time className={styles.date} dateTime={task.createdAt}>
              {formattedDate}
            </time>
          )}
        </div>

        {/* Title */}
        <h3 className={styles.title}>{task.title}</h3>

        {/* Description */}
        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}
      </div>

      {/* Actions */}
      <div
        className={`${styles.actions} ${isHovered || isDragOverlay ? styles.actionsVisible : ''}`}
        role="group"
        aria-label={`Actions for ${task.title}`}
      >
        <button
          onClick={handleEdit}
          className={styles.actionBtn}
          aria-label={`Edit "${task.title}"`}
          type="button"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={handleDelete}
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          aria-label={`Delete "${task.title}"`}
          type="button"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </article>
  )
}
