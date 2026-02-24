package com.swathy.po_management.repository;

import com.swathy.po_management.entity.CustomerMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerMasterRepository extends JpaRepository<CustomerMaster, Long> {

    List<CustomerMaster> findByCustomerNameContainingIgnoreCaseOrderByCustomerName(String name);

    Optional<CustomerMaster> findByGstNumber(String gstNumber);
}
