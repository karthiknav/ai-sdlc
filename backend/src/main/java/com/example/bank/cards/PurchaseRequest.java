package com.example.bank.cards;

import java.math.BigDecimal;

import com.example.bank.transactions.TransactionCategory;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Simulates a point-of-sale spend on the card. */
public record PurchaseRequest(
        @NotNull @DecimalMin(value = "0.01", message = "must be at least 0.01")
        @Digits(integer = 15, fraction = 2, message = "must have at most 2 decimal places")
        BigDecimal amount,
        @NotBlank @Size(max = 60) String merchant,
        TransactionCategory category) {
}
