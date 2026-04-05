
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// Generic fetch wrapper with error handling
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    // Parse error body if available
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`
    try {
      const errorBody = await response.json()
      errorMessage = errorBody.message || errorMessage
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage)
  }

  // Handle 204 No Content (DELETE responses)
  if (response.status === 204) return null

  return response.json()
}

// ─── Tasks API ────────────────────────────────────────────────

/**
 * Fetch all tasks with optional search filter
 * json-server supports ?q= for full-text search
 */
export async function fetchTasks({ search = '', column = null } = {}) {
  const params = new URLSearchParams()

  if (search.trim()) {
    params.set('q', search.trim())
  }

  if (column) {
    params.set('column', column)
  }

  // Sort by creation date descending (newest first)
  params.set('_sort', 'createdAt')
  params.set('_order', 'desc')

  const query = params.toString()
  return request(`/tasks${query ? `?${query}` : ''}`)
}

/**
 * Fetch a single task by ID
 */
export async function fetchTaskById(id) {
  return request(`/tasks/${id}`)
}

/**
 * Create a new task
 */
export async function createTask(taskData) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify({
      ...taskData,
      createdAt: new Date().toISOString(),
    }),
  })
}

/**
 * Update an existing task (full replace)
 */
export async function updateTask(id, taskData) {
  return request(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  })
}

/**
 * Partially update a task (e.g., just the column)
 */
export async function patchTask(id, partialData) {
  return request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(partialData),
  })
}

/**
 * Delete a task by ID
 */
export async function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: 'DELETE',
  })
}
