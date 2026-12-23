package com.example.bank.cards;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;

import com.example.bank.common.error.BusinessRuleException;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * A debit card. Only the last four digits are stored: the full number is never kept (constitution P5).
 */
@Entity
@Table(name = "cards")
class Card {

    private static final SecureRandom RANDOM = new SecureRandom();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id", nullable = false, updatable = false)
    private Long accountId;

    @Column(nullable = false, length = 4, updatable = false)
    private String last4;

    @Column(name = "expiry_month", nullable = false, updatable = false)
    private int expiryMonth;

    @Column(name = "expiry_year", nullable = false, updatable = false)
    private int expiryYear;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private CardStatus status = CardStatus.ACTIVE;

    @Column(name = "monthly_limit", precision = 19, scale = 2)
    private BigDecimal monthlyLimit;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Card() {
        // for JPA
    }

    static Card issue(Long accountId, BigDecimal monthlyLimit) {
        Card card = new Card();
        card.accountId = accountId;
        card.last4 = String.format("%04d", RANDOM.nextInt(10_000));
        YearMonth expiry = YearMonth.now(ZoneOffset.UTC).plusYears(4);
        card.expiryMonth = expiry.getMonthValue();
        card.expiryYear = expiry.getYear();
        card.monthlyLimit = monthlyLimit;
        card.createdAt = Instant.now();
        return card;
    }

    void freeze() {
        requireNotCancelled();
        if (status != CardStatus.ACTIVE) {
            throw new BusinessRuleException("CARD_NOT_ACTIVE", "Only an active card can be frozen");
        }
        status = CardStatus.FROZEN;
    }

    void unfreeze() {
        requireNotCancelled();
        if (status != CardStatus.FROZEN) {
            throw new BusinessRuleException("CARD_NOT_FROZEN", "Only a frozen card can be unfrozen");
        }
        status = CardStatus.ACTIVE;
    }

    void cancel() {
        requireNotCancelled();
        status = CardStatus.CANCELLED;
    }

    void changeLimit(BigDecimal newLimit) {
        requireNotCancelled();
        monthlyLimit = newLimit;
    }

    void requireUsable() {
        if (status != CardStatus.ACTIVE) {
            throw new BusinessRuleException("CARD_NOT_ACTIVE", "This card is " + status.name().toLowerCase());
        }
    }

    private void requireNotCancelled() {
        if (status == CardStatus.CANCELLED) {
            throw new BusinessRuleException("CARD_CANCELLED", "This card has been cancelled");
        }
    }

    Long getId() {
        return id;
    }

    Long getAccountId() {
        return accountId;
    }

    String getLast4() {
        return last4;
    }

    int getExpiryMonth() {
        return expiryMonth;
    }

    int getExpiryYear() {
        return expiryYear;
    }

    CardStatus getStatus() {
        return status;
    }

    BigDecimal getMonthlyLimit() {
        return monthlyLimit;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
