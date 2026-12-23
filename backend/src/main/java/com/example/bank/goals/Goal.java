package com.example.bank.goals;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import com.example.bank.common.error.BusinessRuleException;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * A savings goal. {@code savedAmount} is an earmark inside the account's balance, not a separate pot:
 * no money moves, so the ledger is untouched.
 */
@Entity
@Table(name = "goals")
class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "account_id", nullable = false, updatable = false)
    private Long accountId;

    @Column(name = "target_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal targetAmount;

    @Column(name = "saved_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal savedAmount = BigDecimal.ZERO.setScale(2);

    private LocalDate deadline;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Goal() {
        // for JPA
    }

    static Goal create(String name, Long accountId, BigDecimal targetAmount, LocalDate deadline) {
        Goal goal = new Goal();
        goal.name = name;
        goal.accountId = accountId;
        goal.targetAmount = targetAmount;
        goal.deadline = deadline;
        goal.createdAt = Instant.now();
        return goal;
    }

    void update(String newName, BigDecimal newTarget, LocalDate newDeadline) {
        if (newTarget.compareTo(savedAmount) < 0) {
            throw new BusinessRuleException("GOAL_TARGET_BELOW_SAVED",
                    "Target cannot be lower than the " + savedAmount + " already saved");
        }
        name = newName;
        targetAmount = newTarget;
        deadline = newDeadline;
    }

    void contribute(BigDecimal amount) {
        if (savedAmount.add(amount).compareTo(targetAmount) > 0) {
            throw new BusinessRuleException("GOAL_TARGET_EXCEEDED",
                    "Only " + targetAmount.subtract(savedAmount) + " is left to reach the target");
        }
        savedAmount = savedAmount.add(amount);
    }

    void release(BigDecimal amount) {
        if (amount.compareTo(savedAmount) > 0) {
            throw new BusinessRuleException("INSUFFICIENT_GOAL_FUNDS", "Only " + savedAmount + " is saved in this goal");
        }
        savedAmount = savedAmount.subtract(amount);
    }

    Long getId() {
        return id;
    }

    String getName() {
        return name;
    }

    Long getAccountId() {
        return accountId;
    }

    BigDecimal getTargetAmount() {
        return targetAmount;
    }

    BigDecimal getSavedAmount() {
        return savedAmount;
    }

    LocalDate getDeadline() {
        return deadline;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
