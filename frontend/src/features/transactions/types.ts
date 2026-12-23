import type { IconName } from '@/shared/ui'

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_OUT' | 'TRANSFER_IN'
/** Served by GET /transactions/categories; kept as a string so new backend values need no UI change. */
export type TransactionCategory = string

export interface Transaction {
  id: number
  accountId: number
  type: TransactionType
  amount: number
  balanceAfter: number
  description: string | null
  category: TransactionCategory | null
  transferId: string | null
  createdAt: string
}

export interface PageOf<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export interface TransferInput {
  fromAccountId: number
  toAccountId: number
  amount: number
  description?: string
}

export interface TransferResult {
  transferId: string
  debit: Transaction
  credit: Transaction
}

export interface TransactionFilters {
  accountId?: number | ''
  type?: TransactionType | ''
  category?: string
  from?: string
  to?: string
  q?: string
}

export const TYPE_META: Record<TransactionType, { label: string; direction: 'in' | 'out'; icon: IconName }> = {
  DEPOSIT: { label: 'Deposit', direction: 'in', icon: 'arrowDownLeft' },
  WITHDRAWAL: { label: 'Withdrawal', direction: 'out', icon: 'arrowUpRight' },
  TRANSFER_OUT: { label: 'Transfer out', direction: 'out', icon: 'send' },
  TRANSFER_IN: { label: 'Transfer in', direction: 'in', icon: 'send' },
}
