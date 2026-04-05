// ============================================================
// hooks/useTasks.js — React Query hooks for task CRUD
// ============================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchTasks,
  createTask,
  updateTask,
  patchTask,
  deleteTask,
} from '../utils/api'

// Query key factory — keeps keys consistent across the app
export const taskKeys = {
  all: ['tasks'],
  list: (filters) => [...taskKeys.all, 'list', filters],
}

// ─── Read ──────────────────────────────────────────────────

export function useTasks(search = '') {
  return useQuery({
    queryKey: taskKeys.list({ search }),
    queryFn: () => fetchTasks({ search }),
    // Keep previous data while fetching new (no flicker on search)
    placeholderData: (prev) => prev,
  })
}

// ─── Create ───────────────────────────────────────────────

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTask,
    // Optimistic update — add task immediately before server response
    onMutate: async (newTask) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.all })

      // Snapshot previous value
      const previousTasks = queryClient.getQueriesData({ queryKey: taskKeys.all })

      // Optimistically insert with a temp ID
      queryClient.setQueriesData({ queryKey: taskKeys.all }, (old) => {
        if (!old) return old
        return [
          { ...newTask, id: `temp-${Date.now()}`, createdAt: new Date().toISOString() },
          ...old,
        ]
      })

      return { previousTasks }
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
    },
    onSettled: () => {
      // Always refetch to sync with server
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}

// ─── Update ───────────────────────────────────────────────

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => updateTask(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const previousTasks = queryClient.getQueriesData({ queryKey: taskKeys.all })

      // Optimistically update the task
      queryClient.setQueriesData({ queryKey: taskKeys.all }, (old) => {
        if (!old) return old
        return old.map((t) => (t.id === id ? { ...t, ...data } : t))
      })

      return { previousTasks }
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}

// ─── Move (column change) ─────────────────────────────────

export function useMoveTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, column }) => patchTask(id, { column }),
    // Instant optimistic column swap — crucial for smooth DnD
    onMutate: async ({ id, column }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const previousTasks = queryClient.getQueriesData({ queryKey: taskKeys.all })

      queryClient.setQueriesData({ queryKey: taskKeys.all }, (old) => {
        if (!old) return old
        return old.map((t) => (t.id === id ? { ...t, column } : t))
      })

      return { previousTasks }
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}

// ─── Delete ───────────────────────────────────────────────

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTask,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const previousTasks = queryClient.getQueriesData({ queryKey: taskKeys.all })

      // Optimistically remove
      queryClient.setQueriesData({ queryKey: taskKeys.all }, (old) => {
        if (!old) return old
        return old.filter((t) => t.id !== id)
      })

      return { previousTasks }
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}
