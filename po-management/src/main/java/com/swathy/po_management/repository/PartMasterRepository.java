package com.swathy.po_management.repository;

import com.swathy.po_management.entity.PartMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartMasterRepository extends JpaRepository<PartMaster, Long> {

    Optional<PartMaster> findByPartNumber(String partNumber);

    boolean existsByPartNumber(String partNumber);

    List<PartMaster> findByPartNumberContainingOrPartNameContainingIgnoreCaseOrderByPartNumber(String partNumber, String partName);
}
