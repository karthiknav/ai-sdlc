package com.example.bank.transactions;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.ZoneOffset;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class TransactionSearchApiTest extends ApiTestSupport {

    private long seededAccount() throws Exception {
        long id = createAccount("Search Subject", "USD");
        postJson("/api/accounts/" + id + "/deposits",
                "{\"amount\":1000,\"description\":\"Salary March\",\"category\":\"SALARY\"}", 201);
        postJson("/api/accounts/" + id + "/withdrawals",
                "{\"amount\":40.5,\"description\":\"Whole Foods\",\"category\":\"GROCERIES\"}", 201);
        postJson("/api/accounts/" + id + "/withdrawals",
                "{\"amount\":12,\"description\":\"100% organic\",\"category\":\"GROCERIES\"}", 201);
        postJson("/api/accounts/" + id + "/withdrawals",
                "{\"amount\":9,\"description\":\"=HYPERLINK(\\\"http://x\\\")\",\"category\":\"OTHER\"}", 201);
        return id;
    }

    @Test
    @DisplayName("TXN-1: the category list comes from the backend")
    void listsCategories() throws Exception {
        JsonNode categories = getJson("/api/transactions/categories", 200);
        assertTrue(categories.toString().contains("GROCERIES"));
        assertTrue(categories.toString().contains("SALARY"));
    }

    @Test
    @DisplayName("TXN-2: a deposit or withdrawal keeps its category; an unknown one is rejected")
    void categoryIsStored() throws Exception {
        long id = createAccount("Category Subject", "USD");
        JsonNode tx = postJson("/api/accounts/" + id + "/deposits", "{\"amount\":5,\"category\":\"GIFT\"}", 201);
        assertEquals("GIFT", tx.get("category").asText());
        postJson("/api/accounts/" + id + "/deposits", "{\"amount\":5,\"category\":\"NOT_A_CATEGORY\"}", 400);
    }

    @Test
    @DisplayName("TXN-3: search filters by account, type, category and text, and pages the result")
    void searchFiltersAndPages() throws Exception {
        long id = seededAccount();
        String base = "/api/transactions?accountId=" + id;

        JsonNode all = getJson(base, 200);
        assertEquals(4, all.get("totalItems").asInt());
        assertEquals("OTHER", all.get("items").get(0).get("category").asText(), "newest first");

        assertEquals(3, getJson(base + "&type=WITHDRAWAL", 200).get("totalItems").asInt());
        assertEquals(2, getJson(base + "&category=GROCERIES", 200).get("totalItems").asInt());
        assertEquals(1, getJson(base + "&q=whole", 200).get("totalItems").asInt());

        JsonNode firstPage = getJson(base + "&size=3&page=0", 200);
        assertEquals(3, firstPage.get("items").size());
        assertEquals(2, firstPage.get("totalPages").asInt());
        assertEquals(1, getJson(base + "&size=3&page=1", 200).get("items").size());

        String today = LocalDate.now(ZoneOffset.UTC).toString();
        assertEquals(4, getJson(base + "&from=" + today + "&to=" + today, 200).get("totalItems").asInt());
        assertEquals(0, getJson(base + "&to=2000-01-01", 200).get("totalItems").asInt());
    }

    @Test
    @DisplayName("TXN-4: wildcard characters in the text filter are matched literally")
    void textFilterIsLiteral() throws Exception {
        long id = seededAccount();
        assertEquals(1, getJson("/api/transactions?accountId=" + id + "&q=100%", 200).get("totalItems").asInt());
        assertEquals(0, getJson("/api/transactions?accountId=" + id + "&q=%%", 200).get("totalItems").asInt());
    }

    @Test
    @DisplayName("TXN-5: a reversed date range is a business-rule error")
    void reversedRange() throws Exception {
        JsonNode problem = getJson("/api/transactions?from=2026-02-01&to=2026-01-01", 422);
        assertEquals("INVALID_DATE_RANGE", problem.get("code").asText());
    }

    @Test
    @DisplayName("TXN-6: export returns a CSV download that neutralises spreadsheet formulas")
    void exportsCsv() throws Exception {
        long id = seededAccount();
        mvc.perform(get("/api/transactions/export?accountId=" + id))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", startsWith("text/csv")))
                .andExpect(header().string("Content-Disposition", containsString("transactions.csv")))
                .andExpect(content().string(startsWith("id,created_at,account_id,type,category,amount")))
                .andExpect(content().string(containsString("Salary March")))
                .andExpect(content().string(containsString("'=HYPERLINK")));
    }

    @Test
    @DisplayName("TXN-7: a transfer receipt returns both legs; an unknown id is 404")
    void transferReceipt() throws Exception {
        long from = createAccount("Receipt From", "USD");
        long to = createAccount("Receipt To", "USD");
        deposit(from, "30.00");
        String transferId = postJson("/api/transfers",
                "{\"fromAccountId\":" + from + ",\"toAccountId\":" + to + ",\"amount\":12.34,\"description\":\"Lunch\"}", 201)
                .get("transferId").asText();

        JsonNode receipt = getJson("/api/transfers/" + transferId, 200);
        assertEquals("TRANSFER_OUT", receipt.get("debit").get("type").asText());
        assertEquals("TRANSFER_IN", receipt.get("credit").get("type").asText());
        assertEquals("Lunch", receipt.get("credit").get("description").asText());
        getJson("/api/transfers/does-not-exist", 404);
    }
}
