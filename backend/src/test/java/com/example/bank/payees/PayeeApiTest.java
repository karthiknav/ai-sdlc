package com.example.bank.payees;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class PayeeApiTest extends ApiTestSupport {

    private String numberOf(long accountId) throws Exception {
        return getJson("/api/accounts/" + accountId, 200).get("accountNumber").asText();
    }

    private JsonNode addPayee(String name, long accountId) throws Exception {
        return postJson("/api/payees", "{\"name\":\"" + name + "\",\"accountNumber\":\"" + numberOf(accountId) + "\"}", 201);
    }

    @Test
    @DisplayName("PAY-1: adding a payee resolves the account behind the number")
    void addResolvesAccount() throws Exception {
        long account = createAccount("Payee Target", "EUR");
        JsonNode payee = addPayee("Target", account);
        assertEquals(account, payee.get("accountId").asLong());
        assertEquals("EUR", payee.get("currency").asText());
        assertEquals("ACTIVE", payee.get("accountStatus").asText());
        assertEquals(false, payee.get("favorite").asBoolean());
    }

    @Test
    @DisplayName("PAY-2: an unknown or malformed account number is rejected")
    void rejectsUnknownNumbers() throws Exception {
        JsonNode unknown = postJson("/api/payees", "{\"name\":\"Nobody\",\"accountNumber\":\"BK0000000000\"}", 422);
        assertEquals("UNKNOWN_ACCOUNT_NUMBER", unknown.get("code").asText());
        postJson("/api/payees", "{\"name\":\"Nobody\",\"accountNumber\":\"12345\"}", 400);
        postJson("/api/payees", "{\"name\":\"\",\"accountNumber\":\"BK0000000001\"}", 400);
    }

    @Test
    @DisplayName("PAY-3: the same account cannot be added twice")
    void rejectsDuplicates() throws Exception {
        long account = createAccount("Duplicate Target", "USD");
        addPayee("First", account);
        JsonNode problem = postJson("/api/payees",
                "{\"name\":\"Second\",\"accountNumber\":\"" + numberOf(account) + "\"}", 422);
        assertEquals("PAYEE_EXISTS", problem.get("code").asText());
    }

    @Test
    @DisplayName("PAY-4: favourites are listed first")
    void favouritesFirst() throws Exception {
        JsonNode zed = addPayee("Zed Favourite", createAccount("Zed", "USD"));
        addPayee("Aaron Regular", createAccount("Aaron", "USD"));
        assertEquals(true, patchJson("/api/payees/" + zed.get("id").asLong(), "{\"favorite\":true}", 200)
                .get("favorite").asBoolean());

        JsonNode list = getJson("/api/payees", 200);
        int zedIndex = -1;
        int aaronIndex = -1;
        for (int i = 0; i < list.size(); i++) {
            String name = list.get(i).get("name").asText();
            if (name.equals("Zed Favourite")) {
                zedIndex = i;
            }
            if (name.equals("Aaron Regular")) {
                aaronIndex = i;
            }
        }
        assertTrue(zedIndex >= 0 && zedIndex < aaronIndex, "favourite should precede regular payee");
    }

    @Test
    @DisplayName("PAY-5: a payee can be renamed and deleted")
    void renameAndDelete() throws Exception {
        JsonNode payee = addPayee("Old Name", createAccount("Rename Target", "USD"));
        long id = payee.get("id").asLong();
        assertEquals("New Name", patchJson("/api/payees/" + id, "{\"name\":\"New Name\"}", 200).get("name").asText());
        deleteOk("/api/payees/" + id, 204);
        deleteOk("/api/payees/" + id, 404);
    }
}
