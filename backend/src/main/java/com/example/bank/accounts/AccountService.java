package com.example.bank.accounts;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.common.error.NotFoundException;

/**
 * Public API of the accounts feature. Other features call these methods; they
 * must not touch {@link Account} or {@link AccountRepository} (enforced by ArchitectureTest).
 */
@Service
@Transactional
public class AccountService {

    private final AccountRepository accounts;

    AccountService(AccountRepository accounts) {
        this.accounts = accounts;
    }

    public AccountResponse create(CreateAccountRequest request) {
        return AccountResponse.from(accounts.save(
                Account.open(request.ownerName().trim(), request.nickname(), request.currency())));
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> list() {
        return accounts.findAll().stream().map(AccountResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse get(Long id) {
        return AccountResponse.from(find(id));
    }

    @Transactional(readOnly = true)
    public Optional<AccountResponse> findByNumber(String accountNumber) {
        return accounts.findByAccountNumber(accountNumber).map(AccountResponse::from);
    }

    public AccountResponse rename(Long id, UpdateAccountRequest request) {
        Account account = lock(id);
        account.rename(request.nickname());
        return AccountResponse.from(account);
    }

    public AccountResponse freeze(Long id) {
        Account account = lock(id);
        account.freeze();
        return AccountResponse.from(account);
    }

    public AccountResponse unfreeze(Long id) {
        Account account = lock(id);
        account.unfreeze();
        return AccountResponse.from(account);
    }

    public AccountResponse close(Long id) {
        Account account = lock(id);
        account.close();
        return AccountResponse.from(account);
    }

    /** Takes row locks on all given accounts (in id order). Call first in any multi-account operation. */
    public void lockForUpdate(List<Long> ids) {
        List<Account> locked = accounts.findAllByIdForUpdate(ids);
        if (locked.size() != ids.stream().distinct().count()) {
            throw new NotFoundException("One or more accounts do not exist");
        }
    }

    public AccountResponse credit(Long id, BigDecimal amount) {
        Account account = lock(id);
        account.credit(amount);
        return AccountResponse.from(account);
    }

    public AccountResponse debit(Long id, BigDecimal amount) {
        Account account = lock(id);
        account.debit(amount);
        return AccountResponse.from(account);
    }

    private Account find(Long id) {
        return accounts.findById(id).orElseThrow(() -> notFound(id));
    }

    private Account lock(Long id) {
        return accounts.findByIdForUpdate(id).orElseThrow(() -> notFound(id));
    }

    private static NotFoundException notFound(Long id) {
        return new NotFoundException("Account " + id + " not found");
    }
}
