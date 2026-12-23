package com.example.bank.goals;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Body for creating a goal ({@code accountId} required) or updating one ({@code accountId} ignored). */
public record GoalRequest(
        @NotBlank @Size(max = 80) String name,
        Long accountId,
        @NotNull @DecimalMin(value = "1.00", message = "must be at least 1.00")
        @Digits(integer = 15, fraction = 2, message = "must have at most 2 decimal places")
        BigDecimal targetAmount,
        LocalDate deadline) {
}
