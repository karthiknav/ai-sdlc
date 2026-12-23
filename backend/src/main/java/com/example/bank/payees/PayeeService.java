package com.example.bank.payees;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bank.accounts.AccountResponse;
import com.example.bank.accounts.AccountService;
import com.example.bank.common.error.BusinessRuleException;
import com.example.bank.common.error.NotFoundException;

@Service
@Transactional
public class PayeeService {

    private final PayeeRepository payees;
    private final AccountService accounts;

    PayeeService(PayeeRepository payees, AccountService accounts) {
        this.payees = payees;
        this.accounts = accounts;
    }

    public PayeeResponse create(CreatePayeeRequest request) {
        AccountResponse account = accounts.findByNumber(request.accountNumber())
                .orElseThrow(() -> new BusinessRuleException("UNKNOWN_ACCOUNT_NUMBER",
                        "No account has number " + request.accountNumber()));
        if (payees.existsByAccountNumber(request.accountNumber())) {
            throw new BusinessRuleException("PAYEE_EXISTS", "This account is already in your payees");
        }
        return toResponse(payees.save(Payee.of(request.name().trim(), request.accountNumber())), account);
    }

    @Transactional(readOnly = true)
    public List<PayeeResponse> list() {
        return payees.findAll().stream()
                .map(p -> toResponse(p, accounts.findByNumber(p.getAccountNumber()).orElse(null)))
                .sorted(Comparator.comparing(PayeeResponse::favorite).reversed()
                        .thenComparing(PayeeResponse::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public PayeeResponse update(Long id, UpdatePayeeRequest request) {
        Payee payee = find(id);
        if (request.name() != null) {
            payee.rename(request.name().trim());
        }
        if (request.favorite() != null) {
            payee.setFavorite(request.favorite());
        }
        return toResponse(payee, accounts.findByNumber(payee.getAccountNumber()).orElse(null));
    }

    public void delete(Long id) {
        payees.delete(find(id));
    }

    private Payee find(Long id) {
        return payees.findById(id).orElseThrow(() -> new NotFoundException("Payee " + id + " not found"));
    }

    private static PayeeResponse toResponse(Payee payee, AccountResponse account) {
        return new PayeeResponse(
                payee.getId(),
                payee.getName(),
                payee.getAccountNumber(),
                account == null ? null : account.id(),
                account == null ? null : account.currency(),
                account == null ? null : account.status().name(),
                payee.isFavorite(),
                payee.getCreatedAt());
    }
}
