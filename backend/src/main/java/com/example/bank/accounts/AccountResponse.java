package com.example.bank.accounts;

import java.math.BigDecimal;
import java.time.Instant;

/** Public view of an account. Other features depend on this record, never on the entity. */
public record AccountResponse(
        Long id,
        String accountNumber,
        String ownerName,
        String nickname,
        String currency,
        BigDecimal balance,
        AccountStatus status,
        Instant createdAt) {

    /** What screens and other features show as the account's name. */
    public String displayName() {
        return nickname != null ? nickname : ownerName;
    }

    static AccountResponse from(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getAccountNumber(),
                account.getOwnerName(),
                account.getNickname(),
                account.getCurrency(),
                account.getBalance(),
                account.getStatus(),
                account.getCreatedAt());
    }
}
