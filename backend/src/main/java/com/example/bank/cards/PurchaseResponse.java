package com.example.bank.cards;

import java.math.BigDecimal;
import java.time.Instant;

import com.example.bank.transactions.TransactionCategory;

public record PurchaseResponse(
        Long id,
        Long cardId,
        BigDecimal amount,
        String merchant,
        TransactionCategory category,
        Long transactionId,
        Instant createdAt) {

    static PurchaseResponse from(CardPurchase p) {
        return new PurchaseResponse(p.getId(), p.getCardId(), p.getAmount(), p.getMerchant(),
                p.getCategory(), p.getTransactionId(), p.getCreatedAt());
    }
}
