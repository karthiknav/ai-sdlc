import { api, apiUrl } from '@/shared/api/client'
import type { PageOf, Transaction, TransactionCategory, TransactionFilters, TransferInput, TransferResult } from './types'

export interface MoneyInput {
  amount: number
  description?: string
  category?: TransactionCategory
}

export const deposit = (accountId: number, input: MoneyInput) => api.post<Transaction>(`/accounts/${accountId}/deposits`, input)
export const withdraw = (accountId: number, input: MoneyInput) => api.post<Transaction>(`/accounts/${accountId}/withdrawals`, input)
export const transfer = (input: TransferInput) => api.post<TransferResult>('/transfers', input)
export const getTransfer = (transferId: string) => api.get<TransferResult>(`/transfers/${transferId}`)
export const listCategories = () => api.get<TransactionCategory[]>('/transactions/categories')

export const listTransactions = (accountId: number, limit = 50) => api.get<Transaction[]>(`/accounts/${accountId}/transactions`, { limit })

export const searchTransactions = (filters: TransactionFilters, page: number, size: number) =>
  api.get<PageOf<Transaction>>('/transactions', { ...filters, page, size })

/** Link the browser can follow to download the filtered ledger as CSV. */
export const exportUrl = (filters: TransactionFilters) => apiUrl('/transactions/export', { ...filters })
