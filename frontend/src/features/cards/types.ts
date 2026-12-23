export type CardStatus = 'ACTIVE' | 'FROZEN' | 'CANCELLED'

export interface Card {
  id: number
  accountId: number
  accountNumber: string
  holderName: string
  currency: string
  last4: string
  expiryMonth: number
  expiryYear: number
  status: CardStatus
  monthlyLimit: number | null
  spentThisMonth: number
  createdAt: string
}

export interface Purchase {
  id: number
  cardId: number
  amount: number
  merchant: string
  category: string | null
  transactionId: number
  createdAt: string
}
