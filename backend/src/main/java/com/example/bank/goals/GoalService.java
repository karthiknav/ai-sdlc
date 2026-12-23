package com.example.bank.goals;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.accounts.AccountStatus;
import com.example.bank.common.error.BusinessRuleException;
import com.example.bank.common.error.NotFoundException;

@Service
@Transactional
public class GoalService {

    private final GoalRepository goals;
    private final AccountService accounts;

    GoalService(GoalRepository goals, AccountService accounts) {
        this.goals = goals;
        this.accounts = accounts;
    }

    public GoalResponse create(GoalRequest request) {
        if (request.accountId() == null) {
            throw new BusinessRuleException("ACCOUNT_REQUIRED", "A goal needs an account");
        }
        AccountResponse account = accounts.get(request.accountId());
        if (account.status() == AccountStatus.CLOSED) {
            throw new BusinessRuleException("ACCOUNT_CLOSED", "Account " + account.accountNumber() + " is closed");
        }
        Goal goal = Goal.create(request.name().trim(), account.id(), request.targetAmount(), request.deadline());
        return GoalResponse.from(goals.save(goal), account.currency());
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> list(Long accountId) {
        Map<Long, String> currencies = accounts.list().stream()
                .collect(Collectors.toMap(AccountResponse::id, AccountResponse::currency));
        List<Goal> found = accountId == null ? goals.findAll() : goals.findByAccountIdOrderByIdAsc(accountId);
        return found.stream()
                .sorted(Comparator.comparing(Goal::getId))
                .map(g -> GoalResponse.from(g, currencies.get(g.getAccountId())))
                .toList();
    }

    public GoalResponse update(Long id, GoalRequest request) {
        Goal goal = find(id);
        goal.update(request.name().trim(), request.targetAmount(), request.deadline());
        return toResponse(goal);
    }

    public GoalResponse contribute(Long id, GoalAmountRequest request) {
        Goal goal = find(id);
        accounts.lockForUpdate(List.of(goal.getAccountId()));
        AccountResponse account = accounts.get(goal.getAccountId());
        if (account.status() == AccountStatus.CLOSED) {
            throw new BusinessRuleException("ACCOUNT_CLOSED", "Account " + account.accountNumber() + " is closed");
        }
        BigDecimal unallocated = account.balance().subtract(goals.totalSavedOn(account.id()));
        if (request.amount().compareTo(unallocated) > 0) {
            throw new BusinessRuleException("GOAL_EXCEEDS_AVAILABLE",
                    "Only " + unallocated.max(BigDecimal.ZERO).setScale(2) + " of the balance is not already set aside");
        }
        goal.contribute(request.amount());
        return GoalResponse.from(goal, account.currency());
    }

    public GoalResponse withdraw(Long id, GoalAmountRequest request) {
        Goal goal = find(id);
        goal.release(request.amount());
        return toResponse(goal);
    }

    public void delete(Long id) {
        goals.delete(find(id));
    }

    private GoalResponse toResponse(Goal goal) {
        return GoalResponse.from(goal, accounts.get(goal.getAccountId()).currency());
    }

    private Goal find(Long id) {
        return goals.findById(id).orElseThrow(() -> new NotFoundException("Goal " + id + " not found"));
    }
}

