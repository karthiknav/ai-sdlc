export type AccountStatus = 'ACTIVE' | 'FROZEN' | 'CLOSED'

export interface Account {
  id: number
  accountNumber: string
  ownerName: string
  nickname: string | null
  currency: string
  balance: number
  status: AccountStatus
  createdAt: string
}

export interface CreateAccountInput {
  ownerName: string
  currency: string
  nickname?: string
}

/** Currencies offered when opening an account. The backend accepts any ISO 4217 code. */
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CHF', 'SEK', 'CAD', 'AUD'] as const

/** What screens call an account: its nickname, or the owner's name. */
export const accountName = (account: Pick<Account, 'nickname' | 'ownerName'>) => account.nickname ?? account.ownerName
