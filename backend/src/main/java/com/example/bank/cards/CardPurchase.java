package com.example.bank.cards;

import java.math.BigDecimal;
import java.time.Instant;

import com.example.bank.transactions.TransactionCategory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Authorisation record behind a card spend; the money itself is a ledger withdrawal. */
@Entity
@Table(name = "card_purchases")
class CardPurchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "card_id", nullable = false, updatable = false)
    private Long cardId;

    @Column(nullable = false, updatable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, updatable = false, length = 60)
    private String merchant;

    @Enumerated(EnumType.STRING)
    @Column(updatable = false, length = 30)
    private TransactionCategory category;

    @Column(name = "transaction_id", nullable = false, updatable = false)
    private Long transactionId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CardPurchase() {
        // for JPA
    }

    static CardPurchase of(Long cardId, BigDecimal amount, String merchant,
                           TransactionCategory category, Long transactionId) {
        CardPurchase purchase = new CardPurchase();
        purchase.cardId = cardId;
        purchase.amount = amount;
        purchase.merchant = merchant;
        purchase.category = category;
        purchase.transactionId = transactionId;
        purchase.createdAt = Instant.now();
        return purchase;
    }

    Long getId() {
        return id;
    }

    Long getCardId() {
        return cardId;
    }

    BigDecimal getAmount() {
        return amount;
    }

    String getMerchant() {
        return merchant;
    }

    TransactionCategory getCategory() {
        return category;
    }

    Long getTransactionId() {
        return transactionId;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
