package com.example.bank.transactions;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class TransactionApiTest extends ApiTestSupport {

    @Test
    void depositThenWithdrawUpdatesBalanceAndHistory() throws Exception {
        long id = createAccount("Alan Turing", "USD");

        deposit(id, "100.00");
        JsonNode withdrawal = postJson("/api/accounts/" + id + "/withdrawals",
                "{\"amount\":30.25,\"description\":\"ATM\"}", 201);

        org.junit.jupiter.api.Assertions.assertEquals("WITHDRAWAL", withdrawal.get("type").asText());
        org.junit.jupiter.api.Assertions.assertEquals(0, withdrawal.get("balanceAfter").decimalValue()
                .compareTo(new java.math.BigDecimal("69.75")));

        mvc.perform(get("/api/accounts/" + id))
                .andExpect(jsonPath("$.balance").value(69.75));
        mvc.perform(get("/api/accounts/" + id + "/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].type").value("WITHDRAWAL"))
                .andExpect(jsonPath("$[1].type").value("DEPOSIT"));
    }

    @Test
    void withdrawalBeyondBalanceIsRejected() throws Exception {
        long id = createAccount("Edsger Dijkstra", "USD");
        deposit(id, "10.00");

        JsonNode problem = postJson("/api/accounts/" + id + "/withdrawals", "{\"amount\":10.01}", 422);
        org.junit.jupiter.api.Assertions.assertEquals("INSUFFICIENT_FUNDS", problem.get("code").asText());

        mvc.perform(get("/api/accounts/" + id)).andExpect(jsonPath("$.balance").value(10.0));
    }

    @Test
    void rejectsNonPositiveAndOverPreciseAmounts() throws Exception {
        long id = createAccount("Barbara Liskov", "USD");
        postJson("/api/accounts/" + id + "/deposits", "{\"amount\":0}", 400);
        postJson("/api/accounts/" + id + "/deposits", "{\"amount\":-5}", 400);
        postJson("/api/accounts/" + id + "/deposits", "{\"amount\":1.234}", 400);
    }

    @Test
    void transferMovesMoneyAndWritesBothLedgerEntries() throws Exception {
        long from = createAccount("Donald Knuth", "USD");
        long to = createAccount("Margaret Hamilton", "USD");
        deposit(from, "200.00");

        JsonNode result = postJson("/api/transfers",
                "{\"fromAccountId\":" + from + ",\"toAccountId\":" + to + ",\"amount\":75.50}", 201);
        org.junit.jupiter.api.Assertions.assertEquals(
                result.get("debit").get("transferId").asText(), result.get("credit").get("transferId").asText());

        mvc.perform(get("/api/accounts/" + from)).andExpect(jsonPath("$.balance").value(124.5));
        mvc.perform(get("/api/accounts/" + to)).andExpect(jsonPath("$.balance").value(75.5));
        mvc.perform(get("/api/accounts/" + to + "/transactions"))
                .andExpect(jsonPath("$[0].type").value("TRANSFER_IN"));
    }

    @Test
    void transferRulesAreEnforced() throws Exception {
        long usd = createAccount("Linus T", "USD");
        long eur = createAccount("Guido V", "EUR");
        deposit(usd, "50.00");

        JsonNode mismatch = postJson("/api/transfers",
                "{\"fromAccountId\":" + usd + ",\"toAccountId\":" + eur + ",\"amount\":10}", 422);
        org.junit.jupiter.api.Assertions.assertEquals("CURRENCY_MISMATCH", mismatch.get("code").asText());

        JsonNode same = postJson("/api/transfers",
                "{\"fromAccountId\":" + usd + ",\"toAccountId\":" + usd + ",\"amount\":10}", 422);
        org.junit.jupiter.api.Assertions.assertEquals("SAME_ACCOUNT", same.get("code").asText());

        postJson("/api/transfers",
                "{\"fromAccountId\":" + usd + ",\"toAccountId\":999999,\"amount\":10}", 404);
    }

    @Test
    void failedTransferLeavesBothBalancesUntouched() throws Exception {
        long from = createAccount("Tim B", "USD");
        long to = createAccount("Ken T", "USD");
        deposit(from, "5.00");

        postJson("/api/transfers",
                "{\"fromAccountId\":" + from + ",\"toAccountId\":" + to + ",\"amount\":6.00}", 422);

        mvc.perform(get("/api/accounts/" + from)).andExpect(jsonPath("$.balance").value(5.0));
        mvc.perform(get("/api/accounts/" + to)).andExpect(jsonPath("$.balance").value(0));
    }
}
