package com.swathy.po_management.service;

import com.swathy.po_management.dto.OrderedItemDTO;
import com.swathy.po_management.dto.PurchaseOrderDTO;
import com.swathy.po_management.entity.CustomerMaster;
import com.swathy.po_management.entity.PartMaster;
import com.swathy.po_management.repository.CustomerMasterRepository;
import com.swathy.po_management.repository.PartMasterRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class PurchaseOrderServiceTest {

    @Autowired
    private PurchaseOrderService purchaseOrderService;
    @Autowired
    private CustomerMasterRepository customerMasterRepository;
    @Autowired
    private PartMasterRepository partMasterRepository;

    private Long customerId;
    private Long partId;

    @BeforeEach
    void setup() {
        CustomerMaster c = customerMasterRepository.save(CustomerMaster.builder()
                .customerName("Test Customer")
                .build());
        customerId = c.getId();
        PartMaster p = partMasterRepository.save(PartMaster.builder()
                .partNumber("P001")
                .partName("Part 1")
                .uom("PCS")
                .build());
        partId = p.getId();
    }

    @Test
    void create_calculatesGrandTotal() {
        PurchaseOrderDTO dto = PurchaseOrderDTO.builder()
                .customerId(customerId)
                .orderedDate(LocalDate.now())
                .orderedItems(List.of(
                        OrderedItemDTO.builder().partId(partId).quantity(BigDecimal.TEN).unitPrice(new BigDecimal("100")).build(),
                        OrderedItemDTO.builder().partId(partId).quantity(BigDecimal.ONE).unitPrice(new BigDecimal("50")).build()
                ))
                .build();
        PurchaseOrderDTO saved = purchaseOrderService.create(dto);
        assertNotNull(saved.getOrderNumber());
        assertTrue(saved.getOrderNumber().startsWith("ED-"));
        assertEquals(new BigDecimal("1050.00"), saved.getGrandTotal());
    }
}
