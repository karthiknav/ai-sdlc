package com.example.bank.cards;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

interface CardRepository extends JpaRepository<Card, Long> {

    List<Card> findByAccountIdOrderByIdAsc(Long accountId);
}
