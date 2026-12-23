package com.example.bank.transactions;

import java.time.LocalDate;

/**
 * Filters for searching the ledger. Every field is optional. Dates are inclusive and read as UTC days.
 * {@code text} matches the description, case-insensitively.
 */
public record TransactionQuery(
        Long accountId,
        TransactionType type,
        TransactionCategory category,
        LocalDate from,
        LocalDate to,
        String text,
        int page,
        int size) {

    public static final int MAX_PAGE_SIZE = 100;
    public static final int MAX_EXPORT_ROWS = 5000;

    public TransactionQuery {
        page = Math.max(0, page);
        size = Math.max(1, Math.min(size, MAX_PAGE_SIZE));
        text = text == null || text.isBlank() ? null : text.trim();
    }
}
