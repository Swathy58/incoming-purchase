package com.swathy.po_management.dto;

import com.swathy.po_management.entity.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseOrderDTO {

    private Long id;
    private String orderNumber;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    private String customerName;  // for display
    private String addressLine1;
    private String addressLine2;
    private String addressLine3;
    private String phoneNumber;
    private String emailId;
    private String gstNumber;

    private String orderTerms;
    private String customerPoNumber;
    private LocalDate orderedDate;
    private LocalDate requiredDate;
    private String specialInstructions;
    private String quotationNumber;
    private String enquiryNumber;

    private OrderStatus status;
    private BigDecimal grandTotal;

    @Valid
    @Builder.Default
    private List<OrderedItemDTO> orderedItems = new ArrayList<>();
}
