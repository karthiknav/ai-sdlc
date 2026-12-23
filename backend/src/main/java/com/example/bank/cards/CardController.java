package com.example.bank.cards;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cards")
class CardController {

    private final CardService service;

    CardController(CardService service) {
        this.service = service;
    }

    @GetMapping
    List<CardResponse> list(@RequestParam(required = false) Long accountId) {
        return service.list(accountId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CardResponse issue(@Valid @RequestBody IssueCardRequest request) {
        return service.issue(request);
    }

    @GetMapping("/{id}")
    CardResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping("/{id}/freeze")
    CardResponse freeze(@PathVariable Long id) {
        return service.freeze(id);
    }

    @PostMapping("/{id}/unfreeze")
    CardResponse unfreeze(@PathVariable Long id) {
        return service.unfreeze(id);
    }

    @PostMapping("/{id}/cancel")
    CardResponse cancel(@PathVariable Long id) {
        return service.cancel(id);
    }

    @PutMapping("/{id}/limit")
    CardResponse changeLimit(@PathVariable Long id, @Valid @RequestBody CardLimitRequest request) {
        return service.changeLimit(id, request);
    }

    @PostMapping("/{id}/purchases")
    @ResponseStatus(HttpStatus.CREATED)
    PurchaseResponse purchase(@PathVariable Long id, @Valid @RequestBody PurchaseRequest request) {
        return service.purchase(id, request);
    }

    @GetMapping("/{id}/purchases")
    List<PurchaseResponse> purchases(@PathVariable Long id, @RequestParam(defaultValue = "20") int limit) {
        return service.purchases(id, limit);
    }
}
