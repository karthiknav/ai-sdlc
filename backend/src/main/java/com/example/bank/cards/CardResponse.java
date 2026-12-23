package com.example.bank.cards;

import java.math.BigDecimal;
import java.time.Instant;

/** {@code holderName}, {@code accountNumber} and {@code currency} are resolved from the accounts feature. */
public record CardResponse(
        Long id,
        Long accountId,
        String accountNumber,
        String holderName,
        String currency,
        String last4,
        int expiryMonth,
        int expiryYear,
        CardStatus status,
        BigDecimal monthlyLimit,
        BigDecimal spentThisMonth,
        Instant createdAt) {
}
