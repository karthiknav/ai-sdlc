package com.example.bank.transactions;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    List<Transaction> findByAccountIdOrderByCreatedAtDescIdDesc(Long accountId, Pageable pageable);

    List<Transaction> findByTransferIdOrderByIdAsc(String transferId);

    List<Transaction> findByAccountIdInAndCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAscIdAsc(
            Collection<Long> accountIds, Instant from, Instant to);

    List<Transaction> findByAccountIdInOrderByCreatedAtDescIdDesc(Collection<Long> accountIds, Pageable pageable);
}
