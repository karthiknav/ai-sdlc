package com.example.bank.goals;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;

public record GoalResponse(
        Long id,
        String name,
        Long accountId,
        String currency,
        BigDecimal targetAmount,
        BigDecimal savedAmount,
        int percent,
        boolean completed,
        LocalDate deadline,
        Instant createdAt) {

    static GoalResponse from(Goal goal, String currency) {
        int percent = goal.getSavedAmount().multiply(BigDecimal.valueOf(100))
                .divide(goal.getTargetAmount(), 0, RoundingMode.DOWN).intValue();
        return new GoalResponse(
                goal.getId(),
                goal.getName(),
                goal.getAccountId(),
                currency,
                goal.getTargetAmount(),
                goal.getSavedAmount(),
                Math.min(percent, 100),
                goal.getSavedAmount().compareTo(goal.getTargetAmount()) >= 0,
                goal.getDeadline(),
                goal.getCreatedAt());
    }
}
