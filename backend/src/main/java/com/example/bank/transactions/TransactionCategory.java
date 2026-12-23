package com.example.bank.transactions;

/**
 * Closed list of ledger categories. The API serves it at {@code GET /api/transactions/categories},
 * so the UI never hard-codes it: add a value here and every screen offers it.
 */
public enum TransactionCategory {
    SALARY,
    FREELANCE,
    INTEREST,
    GIFT,
    RENT,
    GROCERIES,
    DINING,
    TRANSPORT,
    ENTERTAINMENT,
    SHOPPING,
    UTILITIES,
    HEALTH,
    TRAVEL,
    EDUCATION,
    OTHER
}
