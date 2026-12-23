import { api } from '@/shared/api/client'
import type { Card, Purchase } from './types'

export const listCards = (accountId?: number) => api.get<Card[]>('/cards', { accountId })
export const issueCard = (input: { accountId: number; monthlyLimit?: number }) => api.post<Card>('/cards', input)
export const freezeCard = (id: number) => api.post<Card>(`/cards/${id}/freeze`)
export const unfreezeCard = (id: number) => api.post<Card>(`/cards/${id}/unfreeze`)
export const cancelCard = (id: number) => api.post<Card>(`/cards/${id}/cancel`)
export const changeLimit = (id: number, monthlyLimit: number | null) => api.put<Card>(`/cards/${id}/limit`, { monthlyLimit })
export const purchase = (id: number, input: { amount: number; merchant: string; category?: string }) =>
  api.post<Purchase>(`/cards/${id}/purchases`, input)
export const listPurchases = (id: number) => api.get<Purchase[]>(`/cards/${id}/purchases`, { limit: 20 })
