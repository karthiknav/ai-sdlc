package com.example.bank.common.error;

/**
 * Thrown when a request is well-formed but violates a business rule
 * (for example insufficient funds). Mapped to HTTP 422 with a stable {@code code}.
 */
public class BusinessRuleException extends RuntimeException {

    private final String code;

    public BusinessRuleException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
