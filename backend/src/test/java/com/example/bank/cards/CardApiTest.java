package com.example.bank.cards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class CardApiTest extends ApiTestSupport {

    private JsonNode issue(long accountId, String limit) throws Exception {
        String body = "{\"accountId\":" + accountId + (limit == null ? "" : ",\"monthlyLimit\":" + limit) + "}";
        return postJson("/api/cards", body, 201);
    }

    private JsonNode purchase(long cardId, String amount, int expected) throws Exception {
        return postJson("/api/cards/" + cardId + "/purchases",
                "{\"amount\":" + amount + ",\"merchant\":\"Corner Shop\",\"category\":\"GROCERIES\"}", expected);
    }

    @Test
    @DisplayName("CRD-1: issuing a card stores only the last four digits and starts ACTIVE")
    void issueCard() throws Exception {
        long account = createAccount("Card Holder", "USD");
        JsonNode card = issue(account, "500.00");
        assertEquals("ACTIVE", card.get("status").asText());
        assertEquals(4, card.get("last4").asText().length());
        assertEquals("Card Holder", card.get("holderName").asText());
        assertEquals(0, card.get("spentThisMonth").decimalValue().signum());
        assertTrue(card.get("expiryYear").asInt() > java.time.Year.now().getValue());
        assertTrue(!card.has("number") && !card.has("pan"));
        postJson("/api/cards", "{\"accountId\":999999}", 404);
    }

    @Test
    @DisplayName("CRD-2: a purchase withdraws from the account and appears in the ledger and card history")
    void purchaseMovesMoney() throws Exception {
        long account = createAccount("Shopper", "USD");
        deposit(account, "100.00");
        long card = issue(account, null).get("id").asLong();

        JsonNode purchase = purchase(card, "23.45", 201);
        assertEquals("Corner Shop", purchase.get("merchant").asText());

        assertEquals(76.55, getJson("/api/accounts/" + account, 200).get("balance").asDouble(), 0.001);
        JsonNode history = getJson("/api/accounts/" + account + "/transactions", 200);
        assertEquals("WITHDRAWAL", history.get(0).get("type").asText());
        assertEquals("GROCERIES", history.get(0).get("category").asText());
        assertEquals(1, getJson("/api/cards/" + card + "/purchases", 200).size());
        assertEquals(23.45, getJson("/api/cards/" + card, 200).get("spentThisMonth").asDouble(), 0.001);
    }

    @Test
    @DisplayName("CRD-3: a purchase over the monthly limit is refused and the limit can be changed")
    void monthlyLimit() throws Exception {
        long account = createAccount("Limit Holder", "USD");
        deposit(account, "1000.00");
        long card = issue(account, "100.00").get("id").asLong();

        purchase(card, "60.00", 201);
        assertEquals("CARD_LIMIT_EXCEEDED", purchase(card, "40.01", 422).get("code").asText());
        purchase(card, "40.00", 201);

        putJson("/api/cards/" + card + "/limit", "{\"monthlyLimit\":500}", 200);
        purchase(card, "40.01", 201);
        assertTrue(putJson("/api/cards/" + card + "/limit", "{}", 200).get("monthlyLimit").isNull());
        putJson("/api/cards/" + card + "/limit", "{\"monthlyLimit\":0.5}", 400);
    }

    @Test
    @DisplayName("CRD-4: a frozen card refuses purchases until unfrozen")
    void freezeAndUnfreeze() throws Exception {
        long account = createAccount("Freezer", "USD");
        deposit(account, "50.00");
        long card = issue(account, null).get("id").asLong();

        assertEquals("FROZEN", postEmpty("/api/cards/" + card + "/freeze", 200).get("status").asText());
        assertEquals("CARD_NOT_ACTIVE", purchase(card, "5", 422).get("code").asText());
        assertEquals("CARD_NOT_ACTIVE", postEmpty("/api/cards/" + card + "/freeze", 422).get("code").asText());

        postEmpty("/api/cards/" + card + "/unfreeze", 200);
        purchase(card, "5", 201);
        assertEquals("CARD_NOT_FROZEN", postEmpty("/api/cards/" + card + "/unfreeze", 422).get("code").asText());
    }

    @Test
    @DisplayName("CRD-5: a cancelled card is terminal")
    void cancelIsTerminal() throws Exception {
        long account = createAccount("Canceller", "USD");
        deposit(account, "50.00");
        long card = issue(account, null).get("id").asLong();

        assertEquals("CANCELLED", postEmpty("/api/cards/" + card + "/cancel", 200).get("status").asText());
        assertEquals("CARD_CANCELLED", postEmpty("/api/cards/" + card + "/unfreeze", 422).get("code").asText());
        assertEquals("CARD_CANCELLED", postEmpty("/api/cards/" + card + "/cancel", 422).get("code").asText());
        assertEquals("CARD_NOT_ACTIVE", purchase(card, "5", 422).get("code").asText());
    }

    @Test
    @DisplayName("CRD-6: a purchase the account cannot cover leaves no trace")
    void insufficientFundsRollsBack() throws Exception {
        long account = createAccount("Broke", "USD");
        deposit(account, "10.00");
        long card = issue(account, null).get("id").asLong();

        assertEquals("INSUFFICIENT_FUNDS", purchase(card, "10.01", 422).get("code").asText());
        assertEquals(0, getJson("/api/cards/" + card + "/purchases", 200).size());
        assertEquals(10.0, getJson("/api/accounts/" + account, 200).get("balance").asDouble(), 0.001);
    }

    @Test
    @DisplayName("CRD-7: a frozen account blocks card purchases")
    void frozenAccount() throws Exception {
        long account = createAccount("Frozen Holder", "USD");
        deposit(account, "10.00");
        long card = issue(account, null).get("id").asLong();
        postEmpty("/api/accounts/" + account + "/freeze", 200);

        assertEquals("ACCOUNT_FROZEN", purchase(card, "1", 422).get("code").asText());
    }

    @Test
    @DisplayName("CRD-8: cards can be listed per account")
    void listPerAccount() throws Exception {
        long a = createAccount("Lister A", "USD");
        long b = createAccount("Lister B", "USD");
        issue(a, null);
        issue(a, null);
        issue(b, null);
        assertEquals(2, getJson("/api/cards?accountId=" + a, 200).size());
        assertEquals(1, getJson("/api/cards?accountId=" + b, 200).size());
    }
}
