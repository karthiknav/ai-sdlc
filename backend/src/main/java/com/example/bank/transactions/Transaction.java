package com.example.bank.transactions;

import java.math.BigDecimal;
import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Immutable ledger entry. It references its account by id only, so the
 * transactions feature never depends on the accounts entity.
 */
@Entity
@Table(name = "transactions")
class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id", nullable = false, updatable = false)
    private Long accountId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private TransactionType type;

    @Column(nullable = false, updatable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "balance_after", nullable = false, updatable = false, precision = 19, scale = 2)
    private BigDecimal balanceAfter;

    @Column(updatable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(updatable = false, length = 30)
    private TransactionCategory category;

    @Column(name = "transfer_id", updatable = false)
    private String transferId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Transaction() {
        // for JPA
    }

    static Transaction of(Long accountId, TransactionType type, BigDecimal amount, BigDecimal balanceAfter,
                          String description, TransactionCategory category, String transferId) {
        Transaction tx = new Transaction();
        tx.accountId = accountId;
        tx.type = type;
        tx.amount = amount;
        tx.balanceAfter = balanceAfter;
        tx.description = description;
        tx.category = category;
        tx.transferId = transferId;
        tx.createdAt = Instant.now();
        return tx;
    }

    Long getId() {
        return id;
    }

    Long getAccountId() {
        return accountId;
    }

    TransactionType getType() {
        return type;
    }

    BigDecimal getAmount() {
        return amount;
    }

    BigDecimal getBalanceAfter() {
        return balanceAfter;
    }

    String getDescription() {
        return description;
    }

    TransactionCategory getCategory() {
        return category;
    }

    String getTransferId() {
        return transferId;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
