package com.example.bank.payees;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A saved beneficiary. It points at an account by number only, so payees never touch the accounts entity. */
@Entity
@Table(name = "payees")
class Payee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "account_number", nullable = false, unique = true, updatable = false)
    private String accountNumber;

    @Column(nullable = false)
    private boolean favorite;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Payee() {
        // for JPA
    }

    static Payee of(String name, String accountNumber) {
        Payee payee = new Payee();
        payee.name = name;
        payee.accountNumber = accountNumber;
        payee.createdAt = Instant.now();
        return payee;
    }

    void rename(String newName) {
        name = newName;
    }

    void setFavorite(boolean value) {
        favorite = value;
    }

    Long getId() {
        return id;
    }

    String getName() {
        return name;
    }

    String getAccountNumber() {
        return accountNumber;
    }

    boolean isFavorite() {
        return favorite;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
