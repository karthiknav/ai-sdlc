package com.example.bank;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Shared helpers for HTTP-level tests. Extend this to test a new feature through its API.
 * Demo data is off here so tests start from an empty bank and own the data they create.
 */
@SpringBootTest(properties = "bank.demo-data.enabled=false")
@AutoConfigureMockMvc
public abstract class ApiTestSupport {

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected ObjectMapper json;

    protected long createAccount(String owner, String currency) throws Exception {
        return createAccount(owner, currency, null);
    }

    protected long createAccount(String owner, String currency, String nickname) throws Exception {
        String nick = nickname == null ? "" : ",\"nickname\":\"" + nickname + "\"";
        String body = mvc.perform(post("/api/accounts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ownerName\":\"" + owner + "\",\"currency\":\"" + currency + "\"" + nick + "}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("id").asLong();
    }

    protected JsonNode postJson(String url, String body, int expectedStatus) throws Exception {
        return send(post(url).contentType(MediaType.APPLICATION_JSON).content(body), expectedStatus);
    }

    protected JsonNode postEmpty(String url, int expectedStatus) throws Exception {
        return send(post(url), expectedStatus);
    }

    protected JsonNode patchJson(String url, String body, int expectedStatus) throws Exception {
        return send(patch(url).contentType(MediaType.APPLICATION_JSON).content(body), expectedStatus);
    }

    protected JsonNode putJson(String url, String body, int expectedStatus) throws Exception {
        return send(put(url).contentType(MediaType.APPLICATION_JSON).content(body), expectedStatus);
    }

    protected JsonNode getJson(String url, int expectedStatus) throws Exception {
        return send(get(url), expectedStatus);
    }

    protected void deleteOk(String url, int expectedStatus) throws Exception {
        mvc.perform(delete(url)).andExpect(status().is(expectedStatus));
    }

    protected void deposit(long accountId, String amount) throws Exception {
        postJson("/api/accounts/" + accountId + "/deposits", "{\"amount\":" + amount + "}", 201);
    }

    protected void withdraw(long accountId, String amount) throws Exception {
        postJson("/api/accounts/" + accountId + "/withdrawals", "{\"amount\":" + amount + "}", 201);
    }

    private JsonNode send(MockHttpServletRequestBuilder request, int expectedStatus) throws Exception {
        String response = mvc.perform(request)
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString();
        return response.isBlank() ? json.nullNode() : json.readTree(response);
    }
}
