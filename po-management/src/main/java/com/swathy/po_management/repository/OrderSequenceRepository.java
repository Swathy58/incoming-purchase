package com.swathy.po_management.repository;

import com.swathy.po_management.entity.OrderSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.Optional;

@Repository
public interface OrderSequenceRepository extends JpaRepository<OrderSequence, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<OrderSequence> findByFinancialYear(String financialYear);
}
