package com.example.bank.goals;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/goals")
class GoalController {

    private final GoalService service;

    GoalController(GoalService service) {
        this.service = service;
    }

    @GetMapping
    List<GoalResponse> list(@RequestParam(required = false) Long accountId) {
        return service.list(accountId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    GoalResponse create(@Valid @RequestBody GoalRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    GoalResponse update(@PathVariable Long id, @Valid @RequestBody GoalRequest request) {
        return service.update(id, request);
    }

    @PostMapping("/{id}/contributions")
    GoalResponse contribute(@PathVariable Long id, @Valid @RequestBody GoalAmountRequest request) {
        return service.contribute(id, request);
    }

    @PostMapping("/{id}/withdrawals")
    GoalResponse withdraw(@PathVariable Long id, @Valid @RequestBody GoalAmountRequest request) {
        return service.withdraw(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
