package com.example.bank.transactions;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Body for deposits and withdrawals. */
public record AmountRequest(
        @NotNull @DecimalMin(value = "0.01", message = "must be at least 0.01")
        @Digits(integer = 15, fraction = 2, message = "must have at most 2 decimal places")
        BigDecimal amount,
        @Size(max = 200) String description,
        TransactionCategory category) {

    public AmountRequest(BigDecimal amount, String description) {
        this(amount, description, null);
    }
}
