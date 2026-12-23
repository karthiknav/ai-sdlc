package com.example.bank.transactions;

import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;

/** Turns a {@link TransactionQuery} into a parameterised JPA criteria (no string-built SQL). */
final class TransactionSpecs {

    private TransactionSpecs() {
    }

    static Specification<Transaction> from(TransactionQuery q) {
        return (root, query, cb) -> {
            List<Predicate> all = new ArrayList<>();
            if (q.accountId() != null) {
                all.add(cb.equal(root.get("accountId"), q.accountId()));
            }
            if (q.type() != null) {
                all.add(cb.equal(root.get("type"), q.type()));
            }
            if (q.category() != null) {
                all.add(cb.equal(root.get("category"), q.category()));
            }
            if (q.from() != null) {
                Instant start = q.from().atStartOfDay(ZoneOffset.UTC).toInstant();
                all.add(cb.greaterThanOrEqualTo(root.<Instant>get("createdAt"), start));
            }
            if (q.to() != null) {
                Instant end = q.to().plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
                all.add(cb.lessThan(root.<Instant>get("createdAt"), end));
            }
            if (q.text() != null) {
                String escaped = q.text().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                all.add(cb.like(cb.lower(root.get("description")), "%" + escaped + "%", '\\'));
            }
            return cb.and(all.toArray(Predicate[]::new));
        };
    }
}
