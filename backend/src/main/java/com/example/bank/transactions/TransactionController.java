package com.example.bank.transactions;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.bank.common.paging.PageResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
class TransactionController {

    private final TransactionService service;

    TransactionController(TransactionService service) {
        this.service = service;
    }

    @PostMapping("/accounts/{accountId}/deposits")
    @ResponseStatus(HttpStatus.CREATED)
    TransactionResponse deposit(@PathVariable Long accountId, @Valid @RequestBody AmountRequest request) {
        return service.deposit(accountId, request);
    }

    @PostMapping("/accounts/{accountId}/withdrawals")
    @ResponseStatus(HttpStatus.CREATED)
    TransactionResponse withdraw(@PathVariable Long accountId, @Valid @RequestBody AmountRequest request) {
        return service.withdraw(accountId, request);
    }

    @PostMapping("/transfers")
    @ResponseStatus(HttpStatus.CREATED)
    TransferResponse transfer(@Valid @RequestBody TransferRequest request) {
        return service.transfer(request);
    }

    @GetMapping("/transfers/{transferId}")
    TransferResponse transfer(@PathVariable String transferId) {
        return service.getTransfer(transferId);
    }

    @GetMapping("/accounts/{accountId}/transactions")
    List<TransactionResponse> history(@PathVariable Long accountId,
                                      @RequestParam(defaultValue = "50") int limit) {
        return service.history(accountId, limit);
    }

    @GetMapping("/transactions")
    PageResponse<TransactionResponse> search(
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) TransactionCategory category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.search(new TransactionQuery(accountId, type, category, from, to, q, page, size));
    }

    @GetMapping("/transactions/export")
    ResponseEntity<String> export(
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) TransactionCategory category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String q) {
        String csv = TransactionCsv.render(service.export(new TransactionQuery(accountId, type, category, from, to, q, 0, 1)));
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("transactions.csv").build().toString())
                .body(csv);
    }

    @GetMapping("/transactions/categories")
    List<TransactionCategory> categories() {
        return List.of(TransactionCategory.values());
    }
}
