package com.example.bank.cards;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;

/** A null limit removes the limit. */
public record CardLimitRequest(
        @DecimalMin(value = "1.00", message = "must be at least 1.00")
        @Digits(integer = 15, fraction = 2, message = "must have at most 2 decimal places")
        BigDecimal monthlyLimit) {
}
