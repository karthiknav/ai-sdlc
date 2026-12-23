package com.example.bank.accounts;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/accounts")
class AccountController {

    private final AccountService service;

    AccountController(AccountService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<AccountResponse> create(@Valid @RequestBody CreateAccountRequest request) {
        AccountResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/accounts/" + created.id())).body(created);
    }

    @GetMapping
    List<AccountResponse> list() {
        return service.list();
    }

    @GetMapping("/{id}")
    AccountResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PatchMapping("/{id}")
    AccountResponse rename(@PathVariable Long id, @Valid @RequestBody UpdateAccountRequest request) {
        return service.rename(id, request);
    }

    @PostMapping("/{id}/freeze")
    AccountResponse freeze(@PathVariable Long id) {
        return service.freeze(id);
    }

    @PostMapping("/{id}/unfreeze")
    AccountResponse unfreeze(@PathVariable Long id) {
        return service.unfreeze(id);
    }

    @PostMapping("/{id}/close")
    AccountResponse close(@PathVariable Long id) {
        return service.close(id);
    }
}
