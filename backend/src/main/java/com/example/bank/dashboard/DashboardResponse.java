package com.example.bank.dashboard;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.example.bank.transactions.TransactionCategory;
import com.example.bank.transactions.TransactionResponse;

/**
 * Everything the overview screen needs in one call. Money is reported per currency; the activity
 * figures cover the selected {@code currency} only, so currencies are never added together.
 */
public record DashboardResponse(
        String currency,
        int days,
        int accountCount,
        int frozenAccountCount,
        List<CurrencyTotal> totals,
        BigDecimal income,
        BigDecimal spending,
        BigDecimal previousIncome,
        BigDecimal previousSpending,
        List<DailyPoint> daily,
        List<CategoryTotal> spendingByCategory,
        List<RecentItem> recent) {

    public record CurrencyTotal(String currency, BigDecimal balance, int accountCount) {
    }

    public record DailyPoint(LocalDate date, BigDecimal income, BigDecimal spending) {
    }

    public record CategoryTotal(TransactionCategory category, BigDecimal amount) {
    }

    public record RecentItem(TransactionResponse transaction, String accountName, String accountNumber, String currency) {
    }
}
