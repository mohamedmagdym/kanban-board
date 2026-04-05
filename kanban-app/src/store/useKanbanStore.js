// ============================================================
// store/useKanbanStore.js — Global UI state via Zustand
// Keeps server state in React Query, UI state here
// ============================================================

import { create } from 'zustand'

const COLUMNS = [
  {
    id: 'backlog',
    label: 'Backlog',
    color: 'var(--col-backlog)',
    dimColor: 'var(--col-backlog-dim)',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    color: 'var(--col-inprogress)',
    dimColor: 'var(--col-inprogress-dim)',
  },
  {
    id: 'review',
    label: 'In Review',
    color: 'var(--col-review)',
    dimColor: 'var(--col-review-dim)',
  },
  {
    id: 'done',
    label: 'Done',
    color: 'var(--col-done)',
    dimColor: 'var(--col-done-dim)',
  },
]

const ITEMS_PER_PAGE = 5

const useKanbanStore = create((set, get) => ({
  // ── Columns config (static) ──────────────────────────────
  columns: COLUMNS,
  itemsPerPage: ITEMS_PER_PAGE,

  // ── Search ───────────────────────────────────────────────
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  // ── Modal state ──────────────────────────────────────────
  modal: {
    isOpen: false,
    mode: 'create', // 'create' | 'edit'
    task: null,     // pre-filled task for edit mode
    defaultColumn: 'backlog',
  },

  openCreateModal: (defaultColumn = 'backlog') =>
    set({
      modal: { isOpen: true, mode: 'create', task: null, defaultColumn },
    }),

  openEditModal: (task) =>
    set({
      modal: { isOpen: true, mode: 'edit', task, defaultColumn: task.column },
    }),

  closeModal: () =>
    set((state) => ({
      modal: { ...state.modal, isOpen: false, task: null },
    })),

  // ── Pagination per column ────────────────────────────────
  // columnPages: { backlog: 1, in_progress: 1, ... }
  columnPages: Object.fromEntries(COLUMNS.map((c) => [c.id, 1])),

  loadMoreInColumn: (columnId) =>
    set((state) => ({
      columnPages: {
        ...state.columnPages,
        [columnId]: state.columnPages[columnId] + 1,
      },
    })),

  resetColumnPage: (columnId) =>
    set((state) => ({
      columnPages: {
        ...state.columnPages,
        [columnId]: 1,
      },
    })),

  resetAllPages: () =>
    set({
      columnPages: Object.fromEntries(COLUMNS.map((c) => [c.id, 1])),
    }),

  // ── Active drag state ────────────────────────────────────
  activeTask: null,
  setActiveTask: (task) => set({ activeTask: task }),
  clearActiveTask: () => set({ activeTask: null }),

  // ── Delete confirmation ──────────────────────────────────
  deleteConfirm: { isOpen: false, taskId: null, taskTitle: '' },

  openDeleteConfirm: (taskId, taskTitle) =>
    set({ deleteConfirm: { isOpen: true, taskId, taskTitle } }),

  closeDeleteConfirm: () =>
    set({ deleteConfirm: { isOpen: false, taskId: null, taskTitle: '' } }),
}))

export default useKanbanStore
