package com.example.bank.payees;

import java.time.Instant;

/** {@code accountId}, {@code currency} and {@code accountStatus} are resolved from the accounts feature. */
public record PayeeResponse(
        Long id,
        String name,
        String accountNumber,
        Long accountId,
        String currency,
        String accountStatus,
        boolean favorite,
        Instant createdAt) {
}
