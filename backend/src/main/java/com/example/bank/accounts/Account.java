package com.example.bank.accounts;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;

import com.example.bank.common.error.BusinessRuleException;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "accounts")
class Account {

    private static final SecureRandom RANDOM = new SecureRandom();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_number", nullable = false, unique = true, updatable = false)
    private String accountNumber;

    @Column(name = "owner_name", nullable = false)
    private String ownerName;

    @Column(length = 60)
    private String nickname;

    @Column(nullable = false, length = 3, updatable = false)
    private String currency;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO.setScale(2);

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private AccountStatus status = AccountStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Account() {
        // for JPA
    }

    static Account open(String ownerName, String nickname, String currency) {
        Account account = new Account();
        account.accountNumber = "BK" + String.format("%010d", RANDOM.nextLong(10_000_000_000L));
        account.ownerName = ownerName;
        account.nickname = blankToNull(nickname);
        account.currency = currency;
        account.createdAt = Instant.now();
        return account;
    }

    void credit(BigDecimal amount) {
        requireNotClosed();
        balance = balance.add(amount);
    }

    void debit(BigDecimal amount) {
        requireNotClosed();
        if (status == AccountStatus.FROZEN) {
            throw new BusinessRuleException("ACCOUNT_FROZEN",
                    "Account " + accountNumber + " is frozen: money cannot leave it");
        }
        if (balance.compareTo(amount) < 0) {
            throw new BusinessRuleException("INSUFFICIENT_FUNDS",
                    "Account " + accountNumber + " has insufficient funds");
        }
        balance = balance.subtract(amount);
    }

    void rename(String newNickname) {
        nickname = blankToNull(newNickname);
    }

    void freeze() {
        if (status != AccountStatus.ACTIVE) {
            throw new BusinessRuleException("ACCOUNT_NOT_ACTIVE", "Only an active account can be frozen");
        }
        status = AccountStatus.FROZEN;
    }

    void unfreeze() {
        if (status != AccountStatus.FROZEN) {
            throw new BusinessRuleException("ACCOUNT_NOT_FROZEN", "Only a frozen account can be unfrozen");
        }
        status = AccountStatus.ACTIVE;
    }

    void close() {
        requireNotClosed();
        if (balance.signum() != 0) {
            throw new BusinessRuleException("ACCOUNT_NOT_EMPTY",
                    "Account " + accountNumber + " still holds money; withdraw or transfer it first");
        }
        status = AccountStatus.CLOSED;
    }

    private void requireNotClosed() {
        if (status == AccountStatus.CLOSED) {
            throw new BusinessRuleException("ACCOUNT_CLOSED", "Account " + accountNumber + " is closed");
        }
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    Long getId() {
        return id;
    }

    String getAccountNumber() {
        return accountNumber;
    }

    String getOwnerName() {
        return ownerName;
    }

    String getNickname() {
        return nickname;
    }

    String getCurrency() {
        return currency;
    }

    BigDecimal getBalance() {
        return balance;
    }

    AccountStatus getStatus() {
        return status;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
