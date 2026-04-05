// ============================================================
// DeleteModal.jsx — Confirmation dialog before deleting a task
// ============================================================

import { useEffect, useCallback } from 'react'
import { Trash2, X, Loader2 } from 'lucide-react'
import useKanbanStore from '../store/useKanbanStore'
import { useDeleteTask } from '../hooks/useTasks'
import styles from './DeleteModal.module.css'

export default function DeleteModal() {
  const { deleteConfirm, closeDeleteConfirm } = useKanbanStore()
  const { isOpen, taskId, taskTitle } = deleteConfirm

  const deleteTask = useDeleteTask()
  const isDeleting = deleteTask.isPending

  // ESC to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) closeDeleteConfirm()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeDeleteConfirm])

  const handleConfirm = useCallback(async () => {
    if (!taskId) return
    try {
      await deleteTask.mutateAsync(taskId)
      closeDeleteConfirm()
    } catch {
      // Handled by React Query
    }
  }, [taskId, deleteTask, closeDeleteConfirm])

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) closeDeleteConfirm()
    },
    [closeDeleteConfirm]
  )

  if (!isOpen) return null

  return (
    <div
      className={styles.backdrop}
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        className={styles.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-desc"
      >
        {/* Icon */}
        <div className={styles.iconWrap} aria-hidden="true">
          <Trash2 size={22} />
        </div>

        {/* Content */}
        <div className={styles.content}>
          <h2 id="delete-title" className={styles.title}>Delete Task?</h2>
          <p id="delete-desc" className={styles.message}>
            Are you sure you want to delete{' '}
            <strong className={styles.taskName}>"{taskTitle}"</strong>?
            This action cannot be undone.
          </p>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            type="button"
            onClick={closeDeleteConfirm}
            className={styles.cancelBtn}
            disabled={isDeleting}
            aria-label="Cancel deletion"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={styles.deleteBtn}
            disabled={isDeleting}
            aria-busy={isDeleting}
            aria-label={`Confirm delete "${taskTitle}"`}
          >
            {isDeleting ? (
              <>
                <Loader2 size={14} className={styles.spinner} aria-hidden="true" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 size={14} aria-hidden="true" />
                Delete
              </>
            )}
          </button>
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={closeDeleteConfirm}
          className={styles.closeBtn}
          aria-label="Close dialog"
          disabled={isDeleting}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
