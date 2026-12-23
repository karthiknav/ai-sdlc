export interface Goal {
  id: number
  name: string
  accountId: number
  currency: string
  targetAmount: number
  savedAmount: number
  percent: number
  completed: boolean
  deadline: string | null
  createdAt: string
}

export interface GoalInput {
  name: string
  accountId?: number
  targetAmount: number
  deadline?: string
}
