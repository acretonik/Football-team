import type { TodoItem } from './types'

type ApiErrorPayload = {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')
const apiBaseUrl =
  configuredApiBaseUrl ?? (import.meta.env.DEV ? '/api' : 'http://localhost:8080/api')

const getErrorMessage = (payload: ApiErrorPayload | null) =>
  payload?.errors?.title?.[0] ?? payload?.detail ?? payload?.title ?? 'Request failed.'

const ensureSuccess = async (response: Response) => {
  if (response.ok) {
    return
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? ((await response.json()) as ApiErrorPayload)
    : null

  throw new Error(getErrorMessage(payload))
}

const requestJson = async <T>(path: string, init?: RequestInit) => {
  const response = await fetch(`${apiBaseUrl}${path}`, init)
  await ensureSuccess(response)
  return (await response.json()) as T
}

const request = async (path: string, init?: RequestInit) => {
  const response = await fetch(`${apiBaseUrl}${path}`, init)
  await ensureSuccess(response)
}

export const getTodos = () => requestJson<TodoItem[]>('/todos')

export const createTodo = (title: string) =>
  requestJson<TodoItem>('/todos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  })

export const updateTodo = (todo: Pick<TodoItem, 'id' | 'title' | 'isCompleted'>) =>
  requestJson<TodoItem>(`/todos/${todo.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: todo.title,
      isCompleted: todo.isCompleted,
    }),
  })

export const deleteTodo = (id: string) =>
  request(`/todos/${id}`, {
    method: 'DELETE',
  })
