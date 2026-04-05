// ============================================================
// Header.jsx — Top navigation with search + branding
// ============================================================

import { useCallback, useRef } from 'react'
import { Search, Plus, LayoutGrid } from 'lucide-react'
import useKanbanStore from '../store/useKanbanStore'
import styles from './Header.module.css'

export default function Header() {
  const { searchQuery, setSearchQuery, openCreateModal, resetAllPages } = useKanbanStore()
  const inputRef = useRef(null)

  // Debounce isn't needed — React Query handles it gracefully
  const handleSearch = useCallback(
    (e) => {
      setSearchQuery(e.target.value)
      resetAllPages() // Reset pagination when searching
    },
    [setSearchQuery, resetAllPages]
  )

  const clearSearch = useCallback(() => {
    setSearchQuery('')
    inputRef.current?.focus()
  }, [setSearchQuery])

  return (
    <header className={styles.header} role="banner">
      <div className={styles.inner}>
        {/* Brand */}
        <div className={styles.brand} aria-label="Kanban Board">
          <div className={styles.brandIcon} aria-hidden="true">
            <LayoutGrid size={18} strokeWidth={2.5} />
          </div>
          <div>
            <span className={styles.brandName}>Kanban</span>
            <span className={styles.brandTagline}>Task Board</span>
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrapper} role="search">
          <label htmlFor="task-search" className="sr-only">
            Search tasks by title or description
          </label>
          <Search
            size={15}
            className={styles.searchIcon}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="task-search"
            type="search"
            className={styles.searchInput}
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={handleSearch}
            autoComplete="off"
            spellCheck={false}
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className={styles.clearBtn}
              aria-label="Clear search"
              type="button"
            >
              ×
            </button>
          )}
        </div>

        {/* Add Task */}
        <button
          onClick={() => openCreateModal()}
          className={styles.addBtn}
          aria-label="Create new task"
          type="button"
        >
          <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  )
}
