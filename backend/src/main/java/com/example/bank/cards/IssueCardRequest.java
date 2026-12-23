package com.example.bank.cards;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public record IssueCardRequest(
        @NotNull Long accountId,
        @DecimalMin(value = "1.00", message = "must be at least 1.00")
        @Digits(integer = 15, fraction = 2, message = "must have at most 2 decimal places")
        BigDecimal monthlyLimit) {
}
