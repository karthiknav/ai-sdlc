package com.example.bank.demodata;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Own context and own in-memory database, because this is the only test that switches the loader on. */
@SpringBootTest(properties = {
        "bank.demo-data.enabled=true",
        "spring.datasource.url=jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1"})
@AutoConfigureMockMvc
class DemoDataTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper json;

    private JsonNode fetch(String url) throws Exception {
        return json.readTree(mvc.perform(get(url)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    @Test
    @DisplayName("DEMO-1: the loader creates accounts, payees, cards and goals through the real rules")
    void seedsEveryFeature() throws Exception {
        assertEquals(6, fetch("/api/accounts").size());
        assertTrue(fetch("/api/payees").size() >= 3);
        assertTrue(fetch("/api/cards").size() >= 3);
        assertTrue(fetch("/api/goals").size() >= 4);
    }

    @Test
    @DisplayName("DEMO-2: every account's ledger agrees with its balance, and no balance is negative")
    void ledgerIsConsistent() throws Exception {
        for (JsonNode account : fetch("/api/accounts")) {
            assertTrue(account.get("balance").decimalValue().signum() >= 0);
            JsonNode history = fetch("/api/accounts/" + account.get("id").asLong() + "/transactions?limit=200");
            assertTrue(history.size() > 0);
            assertEquals(0, history.get(0).get("balanceAfter").decimalValue().compareTo(account.get("balance").decimalValue()),
                    "newest entry must leave the current balance");
        }
    }

    @Test
    @DisplayName("DEMO-3: history is spread over about two months and one account is frozen")
    void historyIsBackdated() throws Exception {
        JsonNode dashboard = fetch("/api/dashboard?currency=USD&days=90");
        long daysWithActivity = 0;
        for (JsonNode day : dashboard.get("daily")) {
            if (day.get("spending").decimalValue().signum() > 0) {
                daysWithActivity++;
            }
        }
        assertTrue(daysWithActivity > 25, "expected spending on many days, got " + daysWithActivity);
        assertEquals(1, dashboard.get("frozenAccountCount").asInt());
    }
}
