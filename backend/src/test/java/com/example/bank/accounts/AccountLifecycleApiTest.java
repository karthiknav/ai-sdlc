package com.example.bank.accounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class AccountLifecycleApiTest extends ApiTestSupport {

    @Test
    @DisplayName("ACC-1: a new account is ACTIVE and keeps its nickname")
    void newAccountIsActiveWithNickname() throws Exception {
        long id = createAccount("Ada Lovelace", "USD", "Everyday");
        JsonNode account = getJson("/api/accounts/" + id, 200);
        assertEquals("ACTIVE", account.get("status").asText());
        assertEquals("Everyday", account.get("nickname").asText());
    }

    @Test
    @DisplayName("ACC-2: an account can be renamed and the nickname cleared")
    void renameAndClear() throws Exception {
        long id = createAccount("Grace Hopper", "USD");
        assertEquals("Holiday", patchJson("/api/accounts/" + id, "{\"nickname\":\"Holiday\"}", 200).get("nickname").asText());
        assertTrue(patchJson("/api/accounts/" + id, "{\"nickname\":\"  \"}", 200).get("nickname").isNull());
        patchJson("/api/accounts/" + id, "{\"nickname\":\"" + "x".repeat(61) + "\"}", 400);
    }

    @Test
    @DisplayName("ACC-3: a frozen account accepts deposits but refuses withdrawals until unfrozen")
    void frozenAccountRefusesMoneyLeaving() throws Exception {
        long id = createAccount("Alan Turing", "USD");
        deposit(id, "100.00");

        assertEquals("FROZEN", postEmpty("/api/accounts/" + id + "/freeze", 200).get("status").asText());
        deposit(id, "5.00");
        JsonNode refused = postJson("/api/accounts/" + id + "/withdrawals", "{\"amount\":1}", 422);
        assertEquals("ACCOUNT_FROZEN", refused.get("code").asText());

        postEmpty("/api/accounts/" + id + "/unfreeze", 200);
        withdraw(id, "1.00");
    }

    @Test
    @DisplayName("ACC-4: closing needs a zero balance, and a closed account refuses all movements")
    void closeNeedsEmptyAccount() throws Exception {
        long id = createAccount("Margaret Hamilton", "USD");
        deposit(id, "20.00");

        assertEquals("ACCOUNT_NOT_EMPTY", postEmpty("/api/accounts/" + id + "/close", 422).get("code").asText());
        withdraw(id, "20.00");
        assertEquals("CLOSED", postEmpty("/api/accounts/" + id + "/close", 200).get("status").asText());

        assertEquals("ACCOUNT_CLOSED",
                postJson("/api/accounts/" + id + "/deposits", "{\"amount\":1}", 422).get("code").asText());
        assertEquals("ACCOUNT_CLOSED", postEmpty("/api/accounts/" + id + "/close", 422).get("code").asText());
    }

    @Test
    @DisplayName("ACC-5: only an active account can be frozen and only a frozen one unfrozen")
    void invalidStatusChanges() throws Exception {
        long id = createAccount("Edsger Dijkstra", "USD");
        assertEquals("ACCOUNT_NOT_FROZEN", postEmpty("/api/accounts/" + id + "/unfreeze", 422).get("code").asText());
        postEmpty("/api/accounts/" + id + "/freeze", 200);
        assertEquals("ACCOUNT_NOT_ACTIVE", postEmpty("/api/accounts/" + id + "/freeze", 422).get("code").asText());
        postEmpty("/api/accounts/999999/freeze", 404);
    }

    @Test
    @DisplayName("ACC-6: a transfer cannot take money out of a frozen account but can pay into one")
    void frozenAccountsInTransfers() throws Exception {
        long frozen = createAccount("Barbara Liskov", "USD");
        long other = createAccount("Donald Knuth", "USD");
        deposit(frozen, "50.00");
        deposit(other, "50.00");
        postEmpty("/api/accounts/" + frozen + "/freeze", 200);

        postJson("/api/transfers", "{\"fromAccountId\":" + other + ",\"toAccountId\":" + frozen + ",\"amount\":10}", 201);
        JsonNode refused = postJson("/api/transfers",
                "{\"fromAccountId\":" + frozen + ",\"toAccountId\":" + other + ",\"amount\":10}", 422);
        assertEquals("ACCOUNT_FROZEN", refused.get("code").asText());
    }
}
