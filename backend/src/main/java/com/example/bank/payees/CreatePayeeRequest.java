package com.example.bank.payees;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreatePayeeRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Pattern(regexp = "BK\\d{10}", message = "must look like BK0123456789") String accountNumber) {
}
