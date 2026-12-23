package com.example.bank.cards;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface CardPurchaseRepository extends JpaRepository<CardPurchase, Long> {

    List<CardPurchase> findByCardIdOrderByCreatedAtDescIdDesc(Long cardId, Pageable pageable);

    @Query("select coalesce(sum(p.amount), 0) from CardPurchase p where p.cardId = :cardId and p.createdAt >= :since")
    BigDecimal spentSince(@Param("cardId") Long cardId, @Param("since") Instant since);
}
