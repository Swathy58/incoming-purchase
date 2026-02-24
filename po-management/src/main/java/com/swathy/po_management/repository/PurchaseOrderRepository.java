package com.swathy.po_management.repository;

import com.swathy.po_management.entity.OrderStatus;
import com.swathy.po_management.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    Optional<PurchaseOrder> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    List<PurchaseOrder> findByStatusOrderByOrderedDateDesc(OrderStatus status);

    List<PurchaseOrder> findByOrderNumberContainingOrCustomerPoNumberContainingOrderByOrderedDateDesc(String orderNumber, String customerPoNumber);

    @Query("SELECT p FROM PurchaseOrder p LEFT JOIN FETCH p.orderedItems o LEFT JOIN FETCH o.part WHERE p.status = :status ORDER BY p.orderedDate DESC")
    List<PurchaseOrder> findByStatusWithItems(@Param("status") OrderStatus status);

    @Query("SELECT p FROM PurchaseOrder p LEFT JOIN FETCH p.customer LEFT JOIN FETCH p.orderedItems o LEFT JOIN FETCH o.part ORDER BY p.orderedDate DESC")
    List<PurchaseOrder> findAllWithDetails();
}
