package com.example.bank.transactions;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.common.error.BusinessRuleException;
import com.example.bank.common.error.NotFoundException;
import com.example.bank.common.paging.PageResponse;

@Service
@Transactional
public class TransactionService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final TransactionRepository transactions;
    private final AccountService accounts;

    TransactionService(TransactionRepository transactions, AccountService accounts) {
        this.transactions = transactions;
        this.accounts = accounts;
    }

    public TransactionResponse deposit(Long accountId, AmountRequest request) {
        AccountResponse account = accounts.credit(accountId, request.amount());
        return record(account, TransactionType.DEPOSIT, request.amount(), request.description(),
                request.category(), null);
    }

    public TransactionResponse withdraw(Long accountId, AmountRequest request) {
        AccountResponse account = accounts.debit(accountId, request.amount());
        return record(account, TransactionType.WITHDRAWAL, request.amount(), request.description(),
                request.category(), null);
    }

    public TransferResponse transfer(TransferRequest request) {
        if (request.fromAccountId().equals(request.toAccountId())) {
            throw new BusinessRuleException("SAME_ACCOUNT", "Cannot transfer to the same account");
        }
        accounts.lockForUpdate(List.of(request.fromAccountId(), request.toAccountId()));

        String from = accounts.get(request.fromAccountId()).currency();
        String to = accounts.get(request.toAccountId()).currency();
        if (!from.equals(to)) {
            throw new BusinessRuleException("CURRENCY_MISMATCH",
                    "Cross-currency transfers are not supported (" + from + " to " + to + ")");
        }

        String transferId = UUID.randomUUID().toString();
        AccountResponse source = accounts.debit(request.fromAccountId(), request.amount());
        AccountResponse target = accounts.credit(request.toAccountId(), request.amount());
        TransactionResponse debit = record(source, TransactionType.TRANSFER_OUT,
                request.amount(), request.description(), null, transferId);
        TransactionResponse credit = record(target, TransactionType.TRANSFER_IN,
                request.amount(), request.description(), null, transferId);
        return new TransferResponse(transferId, debit, credit);
    }

    /** Both ledger legs of a transfer, for receipts. */
    @Transactional(readOnly = true)
    public TransferResponse getTransfer(String transferId) {
        List<TransactionResponse> legs = transactions.findByTransferIdOrderByIdAsc(transferId)
                .stream().map(TransactionResponse::from).toList();
        TransactionResponse debit = legs.stream().filter(t -> t.type() == TransactionType.TRANSFER_OUT)
                .findFirst().orElseThrow(() -> new NotFoundException("Transfer " + transferId + " not found"));
        TransactionResponse credit = legs.stream().filter(t -> t.type() == TransactionType.TRANSFER_IN)
                .findFirst().orElseThrow(() -> new NotFoundException("Transfer " + transferId + " not found"));
        return new TransferResponse(transferId, debit, credit);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> history(Long accountId, int limit) {
        accounts.get(accountId); // 404 if the account does not exist
        int bounded = Math.max(1, Math.min(limit, 200));
        return transactions.findByAccountIdOrderByCreatedAtDescIdDesc(accountId, PageRequest.of(0, bounded))
                .stream().map(TransactionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> search(TransactionQuery query) {
        requireValidRange(query);
        return PageResponse.of(
                transactions.findAll(TransactionSpecs.from(query), PageRequest.of(query.page(), query.size(), NEWEST_FIRST)),
                TransactionResponse::from);
    }

    /** Same filters as {@link #search}, newest first, capped at {@link TransactionQuery#MAX_EXPORT_ROWS}. */
    @Transactional(readOnly = true)
    public List<TransactionResponse> export(TransactionQuery query) {
        requireValidRange(query);
        return transactions.findAll(TransactionSpecs.from(query),
                        PageRequest.of(0, TransactionQuery.MAX_EXPORT_ROWS, NEWEST_FIRST))
                .stream().map(TransactionResponse::from).toList();
    }

    /** Ledger entries of the given accounts in {@code [from, to)}, oldest first. For reporting features. */
    @Transactional(readOnly = true)
    public List<TransactionResponse> findInRange(List<Long> accountIds, Instant from, Instant to) {
        if (accountIds.isEmpty()) {
            return List.of();
        }
        return transactions
                .findByAccountIdInAndCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAscIdAsc(
                        accountIds, from, to)
                .stream().map(TransactionResponse::from).toList();
    }

    /** The newest entries across the given accounts. */
    @Transactional(readOnly = true)
    public List<TransactionResponse> recent(List<Long> accountIds, int limit) {
        if (accountIds.isEmpty()) {
            return List.of();
        }
        return transactions.findByAccountIdInOrderByCreatedAtDescIdDesc(accountIds, PageRequest.of(0, Math.max(1, limit)))
                .stream().map(TransactionResponse::from).toList();
    }

    private static void requireValidRange(TransactionQuery query) {
        if (query.from() != null && query.to() != null && query.from().isAfter(query.to())) {
            throw new BusinessRuleException("INVALID_DATE_RANGE", "'from' must not be after 'to'");
        }
    }

    private TransactionResponse record(AccountResponse account, TransactionType type, BigDecimal amount,
                                       String description, TransactionCategory category, String transferId) {
        Transaction tx = Transaction.of(account.id(), type, amount, account.balance(), description, category, transferId);
        return TransactionResponse.from(transactions.save(tx));
    }
}
