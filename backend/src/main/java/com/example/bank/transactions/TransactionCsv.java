package com.example.bank.transactions;

import java.util.List;

/** Renders ledger rows as CSV, neutralising spreadsheet formula injection in free-text cells. */
final class TransactionCsv {

    private static final String HEADER =
            "id,created_at,account_id,type,category,amount,balance_after,description,transfer_id";

    private TransactionCsv() {
    }

    static String render(List<TransactionResponse> rows) {
        StringBuilder out = new StringBuilder(HEADER).append("\r\n");
        for (TransactionResponse tx : rows) {
            out.append(tx.id()).append(',')
                    .append(tx.createdAt()).append(',')
                    .append(tx.accountId()).append(',')
                    .append(tx.type()).append(',')
                    .append(tx.category() == null ? "" : tx.category()).append(',')
                    .append(tx.amount().toPlainString()).append(',')
                    .append(tx.balanceAfter().toPlainString()).append(',')
                    .append(text(tx.description())).append(',')
                    .append(tx.transferId() == null ? "" : tx.transferId())
                    .append("\r\n");
        }
        return out.toString();
    }

    static String text(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }
        String safe = switch (value.charAt(0)) {
            case '=', '+', '-', '@', '\t', '\r' -> "'" + value;
            default -> value;
        };
        if (safe.contains(",") || safe.contains("\"") || safe.contains("\n") || safe.contains("\r")) {
            return "\"" + safe.replace("\"", "\"\"") + "\"";
        }
        return safe;
    }
}
