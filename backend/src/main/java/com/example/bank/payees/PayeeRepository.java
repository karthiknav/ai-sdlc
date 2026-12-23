package com.example.bank.payees;

import org.springframework.data.jpa.repository.JpaRepository;

interface PayeeRepository extends JpaRepository<Payee, Long> {

    boolean existsByAccountNumber(String accountNumber);
}
