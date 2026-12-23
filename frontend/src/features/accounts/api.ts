import { api } from '@/shared/api/client'
import type { Account, CreateAccountInput } from './types'

export const listAccounts = () => api.get<Account[]>('/accounts')
export const getAccount = (id: number) => api.get<Account>(`/accounts/${id}`)
export const createAccount = (input: CreateAccountInput) => api.post<Account>('/accounts', input)
export const renameAccount = (id: number, nickname: string) => api.patch<Account>(`/accounts/${id}`, { nickname })
export const freezeAccount = (id: number) => api.post<Account>(`/accounts/${id}/freeze`)
export const unfreezeAccount = (id: number) => api.post<Account>(`/accounts/${id}/unfreeze`)
export const closeAccount = (id: number) => api.post<Account>(`/accounts/${id}/close`)
