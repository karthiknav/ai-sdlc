package com.example.bank.accounts;

/**
 * ACTIVE: normal. FROZEN: money may arrive but not leave. CLOSED: terminal, no movements.
 */
public enum AccountStatus {
    ACTIVE,
    FROZEN,
    CLOSED
}
