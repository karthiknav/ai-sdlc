export interface Payee {
  id: number
  name: string
  accountNumber: string
  /** Resolved from the account behind the number; null if it cannot be found. */
  accountId: number | null
  currency: string | null
  accountStatus: string | null
  favorite: boolean
  createdAt: string
}
