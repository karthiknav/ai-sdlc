package com.example.bank.cards;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.accounts.AccountStatus;
import com.example.bank.common.error.BusinessRuleException;
import com.example.bank.common.error.NotFoundException;
import com.example.bank.transactions.AmountRequest;
import com.example.bank.transactions.TransactionCategory;
import com.example.bank.transactions.TransactionResponse;
import com.example.bank.transactions.TransactionService;

@Service
@Transactional
public class CardService {

    private final CardRepository cards;
    private final CardPurchaseRepository purchases;
    private final AccountService accounts;
    private final TransactionService transactions;

    CardService(CardRepository cards, CardPurchaseRepository purchases,
                AccountService accounts, TransactionService transactions) {
        this.cards = cards;
        this.purchases = purchases;
        this.accounts = accounts;
        this.transactions = transactions;
    }

    public CardResponse issue(IssueCardRequest request) {
        AccountResponse account = accounts.get(request.accountId());
        if (account.status() == AccountStatus.CLOSED) {
            throw new BusinessRuleException("ACCOUNT_CLOSED", "Account " + account.accountNumber() + " is closed");
        }
        return toResponse(cards.save(Card.issue(account.id(), request.monthlyLimit())), account);
    }

    @Transactional(readOnly = true)
    public List<CardResponse> list(Long accountId) {
        List<Card> found = accountId == null ? cards.findAll() : cards.findByAccountIdOrderByIdAsc(accountId);
        return found.stream().sorted(Comparator.comparing(Card::getId))
                .map(c -> toResponse(c, accounts.get(c.getAccountId()))).toList();
    }

    @Transactional(readOnly = true)
    public CardResponse get(Long id) {
        Card card = find(id);
        return toResponse(card, accounts.get(card.getAccountId()));
    }

    public CardResponse freeze(Long id) {
        Card card = find(id);
        card.freeze();
        return toResponse(card, accounts.get(card.getAccountId()));
    }

    public CardResponse unfreeze(Long id) {
        Card card = find(id);
        card.unfreeze();
        return toResponse(card, accounts.get(card.getAccountId()));
    }

    public CardResponse cancel(Long id) {
        Card card = find(id);
        card.cancel();
        return toResponse(card, accounts.get(card.getAccountId()));
    }

    public CardResponse changeLimit(Long id, CardLimitRequest request) {
        Card card = find(id);
        card.changeLimit(request.monthlyLimit());
        return toResponse(card, accounts.get(card.getAccountId()));
    }

    /**
     * Spends on the card: checks the card, then the monthly limit, then withdraws from the account
     * through the transactions feature, all in one database transaction.
     */
    public PurchaseResponse purchase(Long cardId, PurchaseRequest request) {
        Card card = find(cardId);
        accounts.lockForUpdate(List.of(card.getAccountId())); // serialises spends on this account
        card.requireUsable();

        BigDecimal spent = purchases.spentSince(card.getId(), startOfMonth());
        if (card.getMonthlyLimit() != null && spent.add(request.amount()).compareTo(card.getMonthlyLimit()) > 0) {
            throw new BusinessRuleException("CARD_LIMIT_EXCEEDED",
                    "This purchase would exceed the monthly limit of " + card.getMonthlyLimit());
        }

        TransactionCategory category = request.category() != null ? request.category() : TransactionCategory.SHOPPING;
        TransactionResponse tx = transactions.withdraw(card.getAccountId(), new AmountRequest(
                request.amount(), "Card •••• " + card.getLast4() + " · " + request.merchant().trim(), category));
        return PurchaseResponse.from(purchases.save(
                CardPurchase.of(card.getId(), request.amount(), request.merchant().trim(), category, tx.id())));
    }

    @Transactional(readOnly = true)
    public List<PurchaseResponse> purchases(Long cardId, int limit) {
        find(cardId);
        return purchases.findByCardIdOrderByCreatedAtDescIdDesc(cardId, PageRequest.of(0, Math.max(1, Math.min(limit, 100))))
                .stream().map(PurchaseResponse::from).toList();
    }

    private Card find(Long id) {
        return cards.findById(id).orElseThrow(() -> new NotFoundException("Card " + id + " not found"));
    }

    private static Instant startOfMonth() {
        return LocalDate.now(ZoneOffset.UTC).withDayOfMonth(1).atStartOfDay(ZoneOffset.UTC).toInstant();
    }

    private CardResponse toResponse(Card card, AccountResponse account) {
        return new CardResponse(
                card.getId(),
                card.getAccountId(),
                account.accountNumber(),
                account.ownerName(),
                account.currency(),
                card.getLast4(),
                card.getExpiryMonth(),
                card.getExpiryYear(),
                card.getStatus(),
                card.getMonthlyLimit(),
                purchases.spentSince(card.getId(), startOfMonth()),
                card.getCreatedAt());
    }
}
