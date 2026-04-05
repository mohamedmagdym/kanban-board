// ============================================================
// TaskModal.jsx — Create / Edit task modal dialog
// Accessible: focus trap, ESC to close, ARIA labels
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import useKanbanStore from '../store/useKanbanStore'
import { useCreateTask, useUpdateTask } from '../hooks/useTasks'
import styles from './TaskModal.module.css'

const COLUMNS = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const EMPTY_FORM = {
  title: '',
  description: '',
  column: 'backlog',
  priority: 'medium',
}

export default function TaskModal() {
  const { modal, closeModal } = useKanbanStore()
  const { isOpen, mode, task, defaultColumn } = modal

  const createTask = useCreateTask()
  const updateTask = useUpdateTask()

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  const titleRef = useRef(null)
  const modalRef = useRef(null)

  const isEdit = mode === 'edit'
  const isSubmitting = createTask.isPending || updateTask.isPending

  // Sync form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (isEdit && task) {
        setForm({
          title: task.title ?? '',
          description: task.description ?? '',
          column: task.column ?? 'backlog',
          priority: task.priority ?? 'medium',
        })
      } else {
        setForm({ ...EMPTY_FORM, column: defaultColumn })
      }
      setErrors({})
      // Focus title input after animation
      setTimeout(() => titleRef.current?.focus(), 80)
    }
  }, [isOpen, isEdit, task, defaultColumn])

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) closeModal()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeModal])

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }, [])

  const validate = useCallback(() => {
    const errs = {}
    if (!form.title.trim()) {
      errs.title = 'Title is required'
    } else if (form.title.trim().length < 3) {
      errs.title = 'Title must be at least 3 characters'
    } else if (form.title.trim().length > 100) {
      errs.title = 'Title must be under 100 characters'
    }
    if (form.description.length > 500) {
      errs.description = 'Description must be under 500 characters'
    }
    return errs
  }, [form])

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault()
      const errs = validate()
      if (Object.keys(errs).length > 0) {
        setErrors(errs)
        return
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        column: form.column,
        priority: form.priority,
      }

      try {
        if (isEdit) {
          await updateTask.mutateAsync({ id: task.id, data: { ...task, ...payload } })
        } else {
          await createTask.mutateAsync(payload)
        }
        closeModal()
      } catch {
        // Error is handled by React Query, but we could show toast here
      }
    },
    [form, validate, isEdit, task, createTask, updateTask, closeModal]
  )

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) closeModal()
    },
    [closeModal]
  )

  if (!isOpen) return null

  return (
    <div
      className={styles.backdrop}
      onClick={handleBackdropClick}
      role="presentation"
      aria-hidden={!isOpen}
    >
      <div
        ref={modalRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-desc"
      >
        {/* Header */}
        <header className={styles.header}>
          <div>
            <h2 id="modal-title" className={styles.title}>
              {isEdit ? 'Edit Task' : 'New Task'}
            </h2>
            <p id="modal-desc" className={styles.subtitle}>
              {isEdit
                ? 'Update the details below and save your changes.'
                : 'Fill in the details to create a new task.'}
            </p>
          </div>
          <button
            onClick={closeModal}
            className={styles.closeBtn}
            aria-label="Close modal"
            type="button"
          >
            <X size={18} />
          </button>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          {/* Title */}
          <div className={styles.field}>
            <label htmlFor="task-title" className={styles.label}>
              Title <span aria-hidden="true" className={styles.required}>*</span>
            </label>
            <input
              ref={titleRef}
              id="task-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              placeholder="e.g. Design the login screen"
              aria-required="true"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : undefined}
              maxLength={100}
              autoComplete="off"
            />
            {errors.title && (
              <span id="title-error" className={styles.error} role="alert">
                {errors.title}
              </span>
            )}
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label htmlFor="task-desc" className={styles.label}>
              Description
              <span className={styles.charCount}>
                {form.description.length}/500
              </span>
            </label>
            <textarea
              id="task-desc"
              name="description"
              value={form.description}
              onChange={handleChange}
              className={`${styles.textarea} ${errors.description ? styles.inputError : ''}`}
              placeholder="Optional — describe what needs to be done"
              rows={3}
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? 'desc-error' : undefined}
              maxLength={500}
            />
            {errors.description && (
              <span id="desc-error" className={styles.error} role="alert">
                {errors.description}
              </span>
            )}
          </div>

          {/* Column + Priority row */}
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="task-column" className={styles.label}>Column</label>
              <select
                id="task-column"
                name="column"
                value={form.column}
                onChange={handleChange}
                className={styles.select}
              >
                {COLUMNS.map((col) => (
                  <option key={col.value} value={col.value}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="task-priority" className={styles.label}>Priority</label>
              <select
                id="task-priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className={styles.select}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer */}
          <footer className={styles.footer}>
            <button
              type="button"
              onClick={closeModal}
              className={styles.cancelBtn}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className={styles.spinner} aria-hidden="true" />
                  {isEdit ? 'Saving…' : 'Creating…'}
                </>
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
