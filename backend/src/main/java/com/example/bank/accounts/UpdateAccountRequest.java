package com.example.bank.accounts;

import jakarta.validation.constraints.Size;

/** Body for renaming an account. A blank nickname clears it. */
public record UpdateAccountRequest(@Size(max = 60) String nickname) {
}
