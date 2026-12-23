package com.example.bank.transactions;

public record TransferResponse(String transferId, TransactionResponse debit, TransactionResponse credit) {
}
