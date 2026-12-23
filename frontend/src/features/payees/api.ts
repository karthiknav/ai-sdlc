import { api } from '@/shared/api/client'
import type { Payee } from './types'

export const listPayees = () => api.get<Payee[]>('/payees')
export const createPayee = (input: { name: string; accountNumber: string }) => api.post<Payee>('/payees', input)
export const updatePayee = (id: number, patch: { name?: string; favorite?: boolean }) => api.patch<Payee>(`/payees/${id}`, patch)
export const deletePayee = (id: number) => api.delete(`/payees/${id}`)
