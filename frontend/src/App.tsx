import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import AddTaskRoundedIcon from '@mui/icons-material/AddTaskRounded'
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { createTodo, deleteTodo, getTodos, updateTodo } from './api'
import type { TodoItem } from './types'

const timestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message.trim().length > 0 ? error.message : fallback

const formatTodoTimestamp = (todo: TodoItem) => {
  const timestamp = todo.updatedAt ?? todo.createdAt
  const prefix = todo.updatedAt ? 'Updated' : 'Created'
  return `${prefix} ${timestampFormatter.format(new Date(timestamp))}`
}

function App() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [title, setTitle] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTodoId, setActiveTodoId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const completedCount = todos.filter((todo) => todo.isCompleted).length
  const remainingCount = todos.length - completedCount

  const loadTodos = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const loadedTodos = await getTodos()
      setTodos(loadedTodos)
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load todos.'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let isCancelled = false

    const loadInitialTodos = async () => {
      try {
        const loadedTodos = await getTodos()

        if (isCancelled) {
          return
        }

        setTodos(loadedTodos)
      } catch (loadError) {
        if (isCancelled) {
          return
        }

        setError(getErrorMessage(loadError, 'Unable to load todos.'))
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadInitialTodos()

    return () => {
      isCancelled = true
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedTitle = title.trim()
    if (trimmedTitle.length === 0) {
      setError('Enter a title before adding a todo.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const createdTodo = await createTodo(trimmedTitle)
      setTodos((currentTodos) => [createdTodo, ...currentTodos])
      setTitle('')
    } catch (createError) {
      setError(getErrorMessage(createError, 'Unable to add the todo.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggle = async (todo: TodoItem) => {
    setActiveTodoId(todo.id)
    setError(null)

    try {
      const updatedTodo = await updateTodo({
        id: todo.id,
        title: todo.title,
        isCompleted: !todo.isCompleted,
      })

      setTodos((currentTodos) =>
        currentTodos.map((currentTodo) =>
          currentTodo.id === updatedTodo.id ? updatedTodo : currentTodo,
        ),
      )
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Unable to update the todo.'))
    } finally {
      setActiveTodoId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setActiveTodoId(id)
    setError(null)

    try {
      await deleteTodo(id)
      setTodos((currentTodos) =>
        currentTodos.filter((currentTodo) => currentTodo.id !== id),
      )
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Unable to delete the todo.'))
    } finally {
      setActiveTodoId(null)
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Stack spacing={3}>
        <Box sx={{ textAlign: 'center' }}>
          <Chip
            color="primary"
            icon={<ChecklistRoundedIcon />}
            label="React + .NET 10 + Azure Table Storage"
            sx={{ mb: 2 }}
            variant="outlined"
          />
          <Typography component="h1" gutterBottom variant="h3">
            Todo list
          </Typography>
          <Typography color="text.secondary" variant="body1">
            Add tasks, mark them complete, and keep them stored in Azure Table
            Storage.
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 4,
            p: 3,
          }}
        >
          <Box component="form" onSubmit={handleSubmit}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                autoFocus
                disabled={isSubmitting}
                fullWidth
                label="New todo"
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Prepare API container image"
                value={title}
              />
              <Button
                disabled={isSubmitting || title.trim().length === 0}
                startIcon={<AddTaskRoundedIcon />}
                type="submit"
                variant="contained"
              >
                Add
              </Button>
            </Stack>
          </Box>
        </Paper>

        {error ? (
          <Alert
            action={
              <Button color="inherit" onClick={() => void loadTodos()} size="small">
                Retry
              </Button>
            }
            severity="error"
          >
            {error}
          </Alert>
        ) : null}

        <Paper
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 4,
            p: 3,
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="h6">Tasks</Typography>
              <Typography color="text.secondary" variant="body2">
                {remainingCount} remaining · {completedCount} completed
              </Typography>
            </Box>
            <Button
              disabled={isLoading}
              onClick={() => void loadTodos()}
              startIcon={<RefreshRoundedIcon />}
              variant="text"
            >
              Refresh
            </Button>
          </Stack>

          <Box sx={{ mt: 3 }}>
            {isLoading ? (
              <Stack sx={{ alignItems: 'center', py: 6 }}>
                <CircularProgress />
              </Stack>
            ) : todos.length === 0 ? (
              <Box
                sx={{
                  border: '1px dashed',
                  borderColor: 'divider',
                  borderRadius: 3,
                  px: 3,
                  py: 6,
                  textAlign: 'center',
                }}
              >
                <Typography gutterBottom variant="h6">
                  No todos yet
                </Typography>
                <Typography color="text.secondary">
                  Create your first task to get started.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2}>
                {todos.map((todo) => {
                  const isBusy = activeTodoId === todo.id

                  return (
                    <Card
                      key={todo.id}
                      elevation={0}
                      sx={{
                        border: '1px solid',
                        borderColor: todo.isCompleted ? 'success.light' : 'divider',
                        borderRadius: 3,
                        opacity: isBusy ? 0.7 : 1,
                      }}
                      variant="outlined"
                    >
                      <CardContent sx={{ '&:last-child': { pb: 2 }, py: 2 }}>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ alignItems: 'center' }}
                        >
                          <Checkbox
                            checked={todo.isCompleted}
                            disabled={isBusy}
                            onChange={() => {
                              void handleToggle(todo)
                            }}
                          />

                          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                            <Typography
                              sx={{
                                fontWeight: 600,
                                textDecoration: todo.isCompleted
                                  ? 'line-through'
                                  : 'none',
                              }}
                              variant="body1"
                            >
                              {todo.title}
                            </Typography>
                            <Typography color="text.secondary" variant="body2">
                              {formatTodoTimestamp(todo)}
                            </Typography>
                          </Box>

                          <Chip
                            color={todo.isCompleted ? 'success' : 'default'}
                            label={todo.isCompleted ? 'Done' : 'Open'}
                            size="small"
                            variant={todo.isCompleted ? 'filled' : 'outlined'}
                          />

                          <IconButton
                            aria-label={`Delete ${todo.title}`}
                            color="error"
                            disabled={isBusy}
                            onClick={() => {
                              void handleDelete(todo.id)
                            }}
                          >
                            <DeleteOutlineRoundedIcon />
                          </IconButton>
                        </Stack>
                      </CardContent>
                    </Card>
                  )
                })}
              </Stack>
            )}
          </Box>
        </Paper>
      </Stack>
    </Container>
  )
}

export default App
