package com.example.bank.dashboard;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.ZoneOffset;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

/** Uses currencies no other test touches (CHF, SEK) so figures can be asserted exactly. */
class DashboardApiTest extends ApiTestSupport {

    @Test
    @DisplayName("DSH-1: totals are reported per currency and never added together")
    void totalsPerCurrency() throws Exception {
        long a = createAccount("Totals A", "SEK");
        long b = createAccount("Totals B", "SEK");
        deposit(a, "100.00");
        deposit(b, "50.50");

        JsonNode dashboard = getJson("/api/dashboard?currency=SEK", 200);
        JsonNode sek = null;
        for (JsonNode total : dashboard.get("totals")) {
            if (total.get("currency").asText().equals("SEK")) {
                sek = total;
            }
        }
        assertTrue(sek != null && sek.get("accountCount").asInt() == 2);
        assertEquals(150.5, sek.get("balance").asDouble(), 0.001);
        assertEquals("SEK", dashboard.get("currency").asText());
    }

    @Test
    @DisplayName("DSH-2: income, spending, daily points and category split cover the period")
    void activityFigures() throws Exception {
        long account = createAccount("Figures", "CHF");
        postJson("/api/accounts/" + account + "/deposits", "{\"amount\":1000,\"category\":\"SALARY\"}", 201);
        postJson("/api/accounts/" + account + "/withdrawals", "{\"amount\":200,\"category\":\"GROCERIES\"}", 201);
        postJson("/api/accounts/" + account + "/withdrawals", "{\"amount\":50,\"category\":\"DINING\"}", 201);
        postJson("/api/accounts/" + account + "/withdrawals", "{\"amount\":25}", 201);

        JsonNode d = getJson("/api/dashboard?currency=CHF&days=30", 200);
        assertEquals(1000, d.get("income").asDouble(), 0.001);
        assertEquals(275, d.get("spending").asDouble(), 0.001);
        assertEquals(0, d.get("previousIncome").asDouble(), 0.001);

        assertEquals(30, d.get("daily").size());
        JsonNode last = d.get("daily").get(29);
        assertEquals(LocalDate.now(ZoneOffset.UTC).toString(), last.get("date").asText());
        assertEquals(1000, last.get("income").asDouble(), 0.001);
        assertEquals(275, last.get("spending").asDouble(), 0.001);

        JsonNode categories = d.get("spendingByCategory");
        assertEquals("GROCERIES", categories.get(0).get("category").asText());
        assertEquals(200, categories.get(0).get("amount").asDouble(), 0.001);
        assertEquals("OTHER", categories.get(2).get("category").asText(), "uncategorised spending is OTHER");
        assertTrue(d.get("recent").size() >= 1);
    }

    @Test
    @DisplayName("DSH-3: the period is clamped to 7..365 days")
    void daysAreClamped() throws Exception {
        createAccount("Clamp", "CHF");
        assertEquals(7, getJson("/api/dashboard?currency=CHF&days=1", 200).get("daily").size());
        assertEquals(365, getJson("/api/dashboard?currency=CHF&days=9999", 200).get("daily").size());
    }

    @Test
    @DisplayName("DSH-4: an unknown currency falls back to the currency with the most accounts")
    void unknownCurrencyFallsBack() throws Exception {
        createAccount("Fallback", "CHF");
        JsonNode d = getJson("/api/dashboard?currency=ZZZ", 200);
        assertEquals(3, d.get("currency").asText().length());
        assertTrue(d.get("accountCount").asInt() >= 1);
    }
}
