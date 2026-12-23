package com.example.bank.goals;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.example.bank.ApiTestSupport;
import com.fasterxml.jackson.databind.JsonNode;

class GoalApiTest extends ApiTestSupport {

    private JsonNode goal(long account, String name, String target) throws Exception {
        return postJson("/api/goals",
                "{\"name\":\"" + name + "\",\"accountId\":" + account + ",\"targetAmount\":" + target + "}", 201);
    }

    private JsonNode add(long goalId, String amount, int expected) throws Exception {
        return postJson("/api/goals/" + goalId + "/contributions", "{\"amount\":" + amount + "}", expected);
    }

    @Test
    @DisplayName("GOL-1: a goal starts empty, in the currency of its account")
    void createGoal() throws Exception {
        long account = createAccount("Goal Setter", "GBP");
        JsonNode goal = goal(account, "Bike", "400.00");
        assertEquals("GBP", goal.get("currency").asText());
        assertEquals(0, goal.get("percent").asInt());
        assertEquals(false, goal.get("completed").asBoolean());

        postJson("/api/goals", "{\"name\":\"No account\",\"targetAmount\":10}", 422);
        postJson("/api/goals", "{\"name\":\"\",\"accountId\":" + account + ",\"targetAmount\":10}", 400);
        postJson("/api/goals", "{\"name\":\"Cheap\",\"accountId\":" + account + ",\"targetAmount\":0.5}", 400);
        postJson("/api/goals", "{\"name\":\"Ghost\",\"accountId\":999999,\"targetAmount\":10}", 404);
    }

    @Test
    @DisplayName("GOL-2: contributions raise progress until the goal is completed")
    void progress() throws Exception {
        long account = createAccount("Saver", "USD");
        deposit(account, "500.00");
        long id = goal(account, "Laptop", "200.00").get("id").asLong();

        assertEquals(25, add(id, "50.00", 200).get("percent").asInt());
        JsonNode done = add(id, "150.00", 200);
        assertEquals(100, done.get("percent").asInt());
        assertEquals(true, done.get("completed").asBoolean());
        assertEquals("GOAL_TARGET_EXCEEDED", add(id, "0.01", 422).get("code").asText());
    }

    @Test
    @DisplayName("GOL-3: money already set aside for one goal cannot be set aside again")
    void earmarksCannotExceedBalance() throws Exception {
        long account = createAccount("Overcommitter", "USD");
        deposit(account, "100.00");
        long first = goal(account, "First", "500.00").get("id").asLong();
        long second = goal(account, "Second", "500.00").get("id").asLong();

        add(first, "70.00", 200);
        assertEquals("GOAL_EXCEEDS_AVAILABLE", add(second, "30.01", 422).get("code").asText());
        add(second, "30.00", 200);
    }

    @Test
    @DisplayName("GOL-4: saved money can be taken back, but not more than was saved")
    void takeBack() throws Exception {
        long account = createAccount("Taker", "USD");
        deposit(account, "100.00");
        long id = goal(account, "Trip", "400.00").get("id").asLong();
        add(id, "40.00", 200);

        JsonNode after = postJson("/api/goals/" + id + "/withdrawals", "{\"amount\":15.00}", 200);
        assertEquals(25.0, after.get("savedAmount").asDouble(), 0.001);
        assertEquals(6, after.get("percent").asInt());
        assertEquals("INSUFFICIENT_GOAL_FUNDS",
                postJson("/api/goals/" + id + "/withdrawals", "{\"amount\":25.01}", 422).get("code").asText());
    }

    @Test
    @DisplayName("GOL-5: a goal can be edited, but its target cannot drop below what is saved")
    void editGoal() throws Exception {
        long account = createAccount("Editor", "USD");
        deposit(account, "100.00");
        long id = goal(account, "Old", "100.00").get("id").asLong();
        add(id, "60.00", 200);

        JsonNode updated = putJson("/api/goals/" + id,
                "{\"name\":\"New\",\"targetAmount\":120.00,\"deadline\":\"2030-01-31\"}", 200);
        assertEquals("New", updated.get("name").asText());
        assertEquals("2030-01-31", updated.get("deadline").asText());
        assertEquals("GOAL_TARGET_BELOW_SAVED",
                putJson("/api/goals/" + id, "{\"name\":\"New\",\"targetAmount\":59.99}", 422).get("code").asText());
    }

    @Test
    @DisplayName("GOL-6: goals can be listed per account and deleted, releasing the earmark")
    void listAndDelete() throws Exception {
        long account = createAccount("Deleter", "USD");
        deposit(account, "100.00");
        long first = goal(account, "Keep", "100.00").get("id").asLong();
        long second = goal(account, "Drop", "100.00").get("id").asLong();
        add(second, "100.00", 200);
        assertEquals(2, getJson("/api/goals?accountId=" + account, 200).size());
        assertEquals("GOAL_EXCEEDS_AVAILABLE", add(first, "1.00", 422).get("code").asText());

        deleteOk("/api/goals/" + second, 204);
        assertEquals(1, getJson("/api/goals?accountId=" + account, 200).size());
        assertTrue(add(first, "100.00", 200).get("completed").asBoolean());
        deleteOk("/api/goals/" + second, 404);
    }
}
