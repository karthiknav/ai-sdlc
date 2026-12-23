import { api } from '@/shared/api/client'
import type { Goal, GoalInput } from './types'

export const listGoals = (accountId?: number) => api.get<Goal[]>('/goals', { accountId })
export const createGoal = (input: GoalInput) => api.post<Goal>('/goals', input)
export const updateGoal = (id: number, input: GoalInput) => api.put<Goal>(`/goals/${id}`, input)
export const contribute = (id: number, amount: number) => api.post<Goal>(`/goals/${id}/contributions`, { amount })
export const takeBack = (id: number, amount: number) => api.post<Goal>(`/goals/${id}/withdrawals`, { amount })
export const deleteGoal = (id: number) => api.delete(`/goals/${id}`)
