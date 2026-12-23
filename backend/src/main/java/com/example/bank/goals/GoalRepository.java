package com.example.bank.goals;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface GoalRepository extends JpaRepository<Goal, Long> {

    List<Goal> findByAccountIdOrderByIdAsc(Long accountId);

    @Query("select coalesce(sum(g.savedAmount), 0) from Goal g where g.accountId = :accountId")
    BigDecimal totalSavedOn(@Param("accountId") Long accountId);
}
