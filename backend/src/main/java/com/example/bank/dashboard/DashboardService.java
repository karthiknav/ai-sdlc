package com.example.bank.dashboard;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.accounts.AccountStatus;
import com.example.bank.dashboard.DashboardResponse.CategoryTotal;
import com.example.bank.dashboard.DashboardResponse.CurrencyTotal;
import com.example.bank.dashboard.DashboardResponse.DailyPoint;
import com.example.bank.dashboard.DashboardResponse.RecentItem;
import com.example.bank.transactions.TransactionCategory;
import com.example.bank.transactions.TransactionResponse;
import com.example.bank.transactions.TransactionService;
import com.example.bank.transactions.TransactionType;

/**
 * Read-only reporting over the public APIs of accounts and transactions. Days are UTC days.
 * Income is deposits and spending is withdrawals; transfers move money between accounts and are not counted.
 */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    static final int MIN_DAYS = 7;
    static final int MAX_DAYS = 365;
    private static final int RECENT = 8;

    private final AccountService accounts;
    private final TransactionService transactions;

    DashboardService(AccountService accounts, TransactionService transactions) {
        this.accounts = accounts;
        this.transactions = transactions;
    }

    public DashboardResponse build(String requestedCurrency, int requestedDays) {
        int days = Math.max(MIN_DAYS, Math.min(requestedDays, MAX_DAYS));
        List<AccountResponse> all = accounts.list();

        Map<String, List<AccountResponse>> byCurrency = all.stream()
                .collect(Collectors.groupingBy(AccountResponse::currency, TreeMap::new, Collectors.toList()));
        List<CurrencyTotal> totals = byCurrency.entrySet().stream()
                .map(e -> new CurrencyTotal(e.getKey(),
                        e.getValue().stream().map(AccountResponse::balance).reduce(BigDecimal.ZERO, BigDecimal::add),
                        e.getValue().size()))
                .toList();

        String currency = pickCurrency(requestedCurrency, byCurrency);
        List<Long> ids = currency == null ? List.of()
                : byCurrency.get(currency).stream().map(AccountResponse::id).toList();

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate start = today.minusDays(days - 1L);
        Instant periodStart = start.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant periodEnd = today.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant previousStart = start.minusDays(days).atStartOfDay(ZoneOffset.UTC).toInstant();

        List<TransactionResponse> window = transactions.findInRange(ids, previousStart, periodEnd);
        List<TransactionResponse> current = window.stream().filter(t -> !t.createdAt().isBefore(periodStart)).toList();
        List<TransactionResponse> previous = window.stream().filter(t -> t.createdAt().isBefore(periodStart)).toList();

        Map<Long, AccountResponse> byId = all.stream().collect(Collectors.toMap(AccountResponse::id, a -> a));
        List<RecentItem> recent = transactions.recent(all.stream().map(AccountResponse::id).toList(), RECENT).stream()
                .map(t -> {
                    AccountResponse a = byId.get(t.accountId());
                    return new RecentItem(t, a.displayName(), a.accountNumber(), a.currency());
                })
                .toList();

        return new DashboardResponse(
                currency,
                days,
                all.size(),
                (int) all.stream().filter(a -> a.status() == AccountStatus.FROZEN).count(),
                totals,
                sum(current, TransactionType.DEPOSIT),
                sum(current, TransactionType.WITHDRAWAL),
                sum(previous, TransactionType.DEPOSIT),
                sum(previous, TransactionType.WITHDRAWAL),
                daily(current, start, today),
                byCategory(current),
                recent);
    }

    /** The requested currency if it exists; otherwise the one with the most accounts (ties: alphabetical). */
    private static String pickCurrency(String requested, Map<String, List<AccountResponse>> byCurrency) {
        if (requested != null && byCurrency.containsKey(requested)) {
            return requested;
        }
        return byCurrency.entrySet().stream()
                .max(Comparator.<Map.Entry<String, List<AccountResponse>>>comparingInt(e -> e.getValue().size())
                        .thenComparing(Map.Entry::getKey, Comparator.reverseOrder()))
                .map(Map.Entry::getKey)
                .orElse(null);
    }

    private static BigDecimal sum(List<TransactionResponse> rows, TransactionType type) {
        return rows.stream().filter(t -> t.type() == type)
                .map(TransactionResponse::amount).reduce(BigDecimal.ZERO.setScale(2), BigDecimal::add);
    }

    private static List<DailyPoint> daily(List<TransactionResponse> rows, LocalDate start, LocalDate end) {
        Map<LocalDate, BigDecimal[]> buckets = new TreeMap<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            buckets.put(d, new BigDecimal[] {BigDecimal.ZERO.setScale(2), BigDecimal.ZERO.setScale(2)});
        }
        for (TransactionResponse t : rows) {
            BigDecimal[] bucket = buckets.get(t.createdAt().atZone(ZoneOffset.UTC).toLocalDate());
            if (bucket == null) {
                continue;
            }
            if (t.type() == TransactionType.DEPOSIT) {
                bucket[0] = bucket[0].add(t.amount());
            } else if (t.type() == TransactionType.WITHDRAWAL) {
                bucket[1] = bucket[1].add(t.amount());
            }
        }
        List<DailyPoint> points = new ArrayList<>();
        buckets.forEach((date, b) -> points.add(new DailyPoint(date, b[0], b[1])));
        return points;
    }

    private static List<CategoryTotal> byCategory(List<TransactionResponse> rows) {
        Map<TransactionCategory, BigDecimal> totals = new EnumMap<>(TransactionCategory.class);
        rows.stream().filter(t -> t.type() == TransactionType.WITHDRAWAL).forEach(t -> totals.merge(
                t.category() == null ? TransactionCategory.OTHER : t.category(), t.amount(), BigDecimal::add));
        return totals.entrySet().stream()
                .map(e -> new CategoryTotal(e.getKey(), e.getValue()))
                .sorted(Comparator.comparing(CategoryTotal::amount).reversed())
                .toList();
    }
}
