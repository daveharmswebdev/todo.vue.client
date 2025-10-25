export interface TodoItem {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: string
  updatedAt: string
  region?: string
  status?: string
}

export type TodoList = TodoItem[]
