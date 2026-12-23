package com.example.bank.demodata;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.accounts.CreateAccountRequest;
import com.example.bank.cards.CardResponse;
import com.example.bank.cards.CardService;
import com.example.bank.cards.IssueCardRequest;
import com.example.bank.cards.PurchaseRequest;
import com.example.bank.goals.GoalAmountRequest;
import com.example.bank.goals.GoalRequest;
import com.example.bank.goals.GoalResponse;
import com.example.bank.goals.GoalService;
import com.example.bank.payees.CreatePayeeRequest;
import com.example.bank.payees.PayeeResponse;
import com.example.bank.payees.PayeeService;
import com.example.bank.payees.UpdatePayeeRequest;
import com.example.bank.transactions.AmountRequest;
import com.example.bank.transactions.TransactionCategory;
import com.example.bank.transactions.TransactionResponse;
import com.example.bank.transactions.TransactionService;
import com.example.bank.transactions.TransferRequest;
import com.example.bank.transactions.TransferResponse;

/**
 * Fills the in-memory database with about two months of believable history so every screen has
 * something to show. Off in tests; switch it off for a clean slate with {@code BANK_DEMO_DATA=false}.
 *
 * <p>Everything goes through the public services, so all business rules apply and balances are real.
 * The one exception is back-dating: ledger rows are created "now" and their timestamps are then moved
 * into the past, which only a fixture may do. The data is fictional.
 */
@Component
@ConditionalOnProperty(name = "bank.demo-data.enabled", havingValue = "true")
class DemoDataLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataLoader.class);
    private static final int HISTORY_DAYS = 60;

    private final AccountService accounts;
    private final TransactionService transactions;
    private final PayeeService payees;
    private final CardService cards;
    private final GoalService goals;
    private final JdbcTemplate jdbc;

    private final Random random = new Random(7);
    private final Map<Long, Instant> backdated = new LinkedHashMap<>();
    private final Map<Long, BigDecimal> balances = new LinkedHashMap<>();
    private LocalDate today;
    private int slot;
    private int daysAgo;

    DemoDataLoader(AccountService accounts, TransactionService transactions, PayeeService payees,
                   CardService cards, GoalService goals, JdbcTemplate jdbc) {
        this.accounts = accounts;
        this.transactions = transactions;
        this.payees = payees;
        this.cards = cards;
        this.goals = goals;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!accounts.list().isEmpty()) {
            return;
        }
        today = LocalDate.now(ZoneOffset.UTC);

        AccountResponse everyday = open("Ada Lovelace", "Everyday", "USD");
        AccountResponse savings = open("Ada Lovelace", "Rainy-day savings", "USD");
        AccountResponse grace = open("Grace Hopper", "Studio account", "USD");
        AccountResponse travel = open("Alan Turing", "Travel fund", "EUR");
        AccountResponse margaret = open("Margaret Hamilton", null, "GBP");
        AccountResponse edsger = open("Edsger Dijkstra", null, "USD");

        for (daysAgo = HISTORY_DAYS; daysAgo >= 1; daysAgo--) {
            slot = 0;
            LocalDate date = today.minusDays(daysAgo);
            int dom = date.getDayOfMonth();

            if (daysAgo == HISTORY_DAYS) {
                deposit(everyday, 4200, "Opening balance", TransactionCategory.OTHER);
                deposit(savings, 6000, "Opening balance", TransactionCategory.OTHER);
                deposit(grace, 2000, "Opening balance", TransactionCategory.OTHER);
                deposit(travel, 2400, "Opening balance", TransactionCategory.OTHER);
                deposit(margaret, 1800, "Opening balance", TransactionCategory.OTHER);
                deposit(edsger, 300, "Opening balance", TransactionCategory.OTHER);
            }
            if (daysAgo == 50) {
                withdraw(edsger, 40, "Book order", TransactionCategory.EDUCATION);
            }

            everydayDay(everyday, savings, grace, date, dom);
            graceDay(grace, everyday, date);
            travelDay(travel);
            margaretDay(margaret, dom);
        }

        accounts.freeze(edsger.id());
        applyBackdating(List.of(everyday, savings, grace, travel, margaret, edsger));

        PayeeResponse gracePayee = payees.create(new CreatePayeeRequest("Grace Hopper", grace.accountNumber()));
        payees.update(gracePayee.id(), new UpdatePayeeRequest(null, true));
        PayeeResponse alanPayee = payees.create(new CreatePayeeRequest("Alan Turing", travel.accountNumber()));
        payees.update(alanPayee.id(), new UpdatePayeeRequest(null, true));
        payees.create(new CreatePayeeRequest("Margaret Hamilton", margaret.accountNumber()));

        CardResponse everydayCard = cards.issue(new IssueCardRequest(everyday.id(), money(1500)));
        CardResponse graceCard = cards.issue(new IssueCardRequest(grace.id(), money(800)));
        CardResponse travelCard = cards.issue(new IssueCardRequest(travel.id(), null));
        spend(everydayCard, 4.80, "Blue Bottle Coffee", TransactionCategory.DINING);
        spend(everydayCard, 62.15, "Whole Foods", TransactionCategory.GROCERIES);
        spend(everydayCard, 15.99, "Streamflix", TransactionCategory.ENTERTAINMENT);
        spend(travelCard, 212.40, "Air France", TransactionCategory.TRAVEL);
        spend(travelCard, 148.00, "Hotel Kyoto", TransactionCategory.TRAVEL);
        cards.freeze(graceCard.id());

        saveTowards(everyday, "New laptop", 2400, 650, null);
        saveTowards(everyday, "Concert tickets", 300, 300, today.plusDays(10));
        saveTowards(savings, "Emergency fund", 10000, 4200, null);
        saveTowards(travel, "Japan trip", 3000, 1450, today.plusDays(120));

        log.info("Demo data loaded: {} accounts, {} back-dated ledger entries", accounts.list().size(), backdated.size());
    }

    // ------------------------------------------------------------------ daily scripts

    private void everydayDay(AccountResponse everyday, AccountResponse savings, AccountResponse grace,
                             LocalDate date, int dom) {
        if (dom == 1 || dom == 15) {
            deposit(everyday, 2850, "Salary · Analytical Engines Ltd", TransactionCategory.SALARY);
        }
        if (dom == 3) {
            withdraw(everyday, 1150, "Rent · Babbage Properties", TransactionCategory.RENT);
        }
        if (dom == 5) {
            withdraw(everyday, 92.40, "Electricity and water", TransactionCategory.UTILITIES);
        }
        if (dom == 12) {
            withdraw(everyday, 14.99, "Streamflix subscription", TransactionCategory.ENTERTAINMENT);
        }
        if (dom == 20) {
            withdraw(everyday, 59, "Mobile plan", TransactionCategory.UTILITIES);
        }
        if (dom == 28) {
            double interest = balances.get(savings.id()).multiply(new BigDecimal("0.0035")).doubleValue();
            deposit(savings, interest, "Monthly interest", TransactionCategory.INTEREST);
        }
        if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            transfer(everyday, savings, 250, "Weekly savings");
        }
        if (daysAgo == 19) {
            transfer(everyday, grace, 118, "Concert tickets");
        }
        if (random.nextDouble() < 0.55) {
            spendRandom(everyday, 24, 96, TransactionCategory.GROCERIES, "Whole Foods", "Trader Joe's", "Corner Market");
        }
        if (random.nextDouble() < 0.35) {
            spendRandom(everyday, 9, 52, TransactionCategory.DINING, "Luigi's Trattoria", "Noodle Bar", "Blue Bottle Coffee");
        }
        if (random.nextDouble() < 0.45) {
            spendRandom(everyday, 3, 28, TransactionCategory.TRANSPORT, "City Metro", "Rideshare", "Bike share");
        }
        if (random.nextDouble() < 0.12) {
            spendRandom(everyday, 18, 160, TransactionCategory.SHOPPING, "Paper & Co.", "Outfitters", "Home Goods");
        }
        if (random.nextDouble() < 0.10) {
            spendRandom(everyday, 8, 55, TransactionCategory.ENTERTAINMENT, "Cinema Palace", "Bookshop", "Arcade");
        }
        if (random.nextDouble() < 0.05) {
            spendRandom(everyday, 12, 70, TransactionCategory.HEALTH, "Pharmacy", "Dr. Franklin");
        }
    }

    private void graceDay(AccountResponse grace, AccountResponse everyday, LocalDate date) {
        if (daysAgo % 7 == 0) {
            deposit(grace, 640, "Client invoice", TransactionCategory.FREELANCE);
        }
        if (daysAgo == 42) {
            transfer(everyday, grace, 42.50, "Dinner split");
        }
        if (random.nextDouble() < 0.30) {
            spendRandom(grace, 8, 60, TransactionCategory.DINING, "Noodle Bar", "Ramen House");
        }
        if (date.getDayOfMonth() == 9) {
            spendRandom(grace, 90, 180, TransactionCategory.SHOPPING, "Art Supplies Co.");
        }
    }

    private void travelDay(AccountResponse travel) {
        if (daysAgo % 14 == 0) {
            deposit(travel, 600, "Freelance payout", TransactionCategory.FREELANCE);
        }
        if (daysAgo % 9 == 0) {
            spendRandom(travel, 80, 190, TransactionCategory.TRAVEL, "Rail Europe", "Hostel Berlin", "Airline");
        }
        if (random.nextDouble() < 0.30) {
            spendRandom(travel, 6, 40, TransactionCategory.DINING, "Café Central", "Bistro Lumière");
        }
    }

    private void margaretDay(AccountResponse margaret, int dom) {
        if (dom == 1) {
            deposit(margaret, 2100, "Salary · Apollo Software", TransactionCategory.SALARY);
        }
        if (dom == 2) {
            withdraw(margaret, 750, "Rent", TransactionCategory.RENT);
        }
        if (random.nextDouble() < 0.35) {
            spendRandom(margaret, 15, 70, TransactionCategory.GROCERIES, "Tesco", "Waitrose");
        }
        if (random.nextDouble() < 0.30) {
            spendRandom(margaret, 2, 18, TransactionCategory.TRANSPORT, "Tube", "Bus pass");
        }
    }

    // ------------------------------------------------------------------ building blocks

    private AccountResponse open(String owner, String nickname, String currency) {
        AccountResponse account = accounts.create(new CreateAccountRequest(owner, currency, nickname));
        balances.put(account.id(), BigDecimal.ZERO.setScale(2));
        return account;
    }

    private void spendRandom(AccountResponse account, double min, double max, TransactionCategory category,
                             String... merchants) {
        double amount = min + random.nextDouble() * (max - min);
        BigDecimal wanted = money(amount);
        // keep a cushion so the demo never overdraws and the account still looks lived-in
        if (balances.get(account.id()).subtract(wanted).compareTo(new BigDecimal("150")) < 0) {
            return;
        }
        withdraw(account, wanted.doubleValue(), merchants[random.nextInt(merchants.length)], category);
    }

    private void deposit(AccountResponse account, double amount, String description, TransactionCategory category) {
        TransactionResponse tx = transactions.deposit(account.id(), new AmountRequest(money(amount), description, category));
        track(tx);
    }

    private void withdraw(AccountResponse account, double amount, String description, TransactionCategory category) {
        TransactionResponse tx = transactions.withdraw(account.id(), new AmountRequest(money(amount), description, category));
        track(tx);
    }

    private void transfer(AccountResponse from, AccountResponse to, double amount, String description) {
        BigDecimal wanted = money(amount);
        if (balances.get(from.id()).subtract(wanted).compareTo(new BigDecimal("150")) < 0) {
            return;
        }
        TransferResponse result = transactions.transfer(new TransferRequest(from.id(), to.id(), wanted, description));
        track(result.debit());
        track(result.credit());
    }

    private void track(TransactionResponse tx) {
        balances.put(tx.accountId(), tx.balanceAfter());
        backdated.put(tx.id(), today.minusDays(daysAgo).atStartOfDay(ZoneOffset.UTC).toInstant()
                .plus(Duration.ofHours(6)).plus(Duration.ofMinutes(4L * slot++)));
    }

    private void applyBackdating(List<AccountResponse> opened) {
        List<Object[]> rows = new ArrayList<>();
        backdated.forEach((id, at) -> rows.add(new Object[] {at.atOffset(ZoneOffset.UTC), id}));
        jdbc.batchUpdate("update transactions set created_at = ? where id = ?", rows);

        Instant opening = today.minusDays(HISTORY_DAYS + 1L).atStartOfDay(ZoneOffset.UTC).toInstant();
        List<Object[]> accountRows = new ArrayList<>();
        opened.forEach(a -> accountRows.add(new Object[] {opening.atOffset(ZoneOffset.UTC), a.id()}));
        jdbc.batchUpdate("update accounts set created_at = ? where id = ?", accountRows);
    }

    private void spend(CardResponse card, double amount, String merchant, TransactionCategory category) {
        cards.purchase(card.id(), new PurchaseRequest(money(amount), merchant, category));
    }

    private void saveTowards(AccountResponse account, String name, double target, double saved, LocalDate deadline) {
        GoalResponse goal = goals.create(new GoalRequest(name, account.id(), money(target), deadline));
        goals.contribute(goal.id(), new GoalAmountRequest(money(saved)));
    }

    private static BigDecimal money(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_EVEN);
    }
}
