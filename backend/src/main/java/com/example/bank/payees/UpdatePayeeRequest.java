package com.example.bank.payees;

import jakarta.validation.constraints.Size;

/** Partial update: send only the fields to change. */
public record UpdatePayeeRequest(@Size(min = 1, max = 100) String name, Boolean favorite) {
}
