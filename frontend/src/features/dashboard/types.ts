export interface Dashboard {
  currency: string | null
  days: number
  accountCount: number
  frozenAccountCount: number
  totals: { currency: string; balance: number; accountCount: number }[]
  income: number
  spending: number
  previousIncome: number
  previousSpending: number
  daily: { date: string; income: number; spending: number }[]
  spendingByCategory: { category: string; amount: number }[]
  recent: {
    transaction: {
      id: number
      accountId: number
      type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_OUT' | 'TRANSFER_IN'
      amount: number
      description: string | null
      category: string | null
      createdAt: string
    }
    accountName: string
    accountNumber: string
    currency: string
  }[]
}
