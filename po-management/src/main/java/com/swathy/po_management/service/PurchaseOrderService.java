package com.swathy.po_management.service;

import com.swathy.po_management.dto.OrderedItemDTO;
import com.swathy.po_management.dto.PurchaseOrderDTO;
import com.swathy.po_management.entity.*;
import com.swathy.po_management.exception.ResourceNotFoundException;
import com.swathy.po_management.repository.CustomerMasterRepository;
import com.swathy.po_management.repository.PartMasterRepository;
import com.swathy.po_management.repository.PurchaseOrderRepository;
import com.swathy.po_management.util.OrderNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final CustomerMasterRepository customerMasterRepository;
    private final PartMasterRepository partMasterRepository;
    private final OrderNumberGenerator orderNumberGenerator;

    @Transactional
    public PurchaseOrderDTO create(PurchaseOrderDTO dto) {
        CustomerMaster customer = customerMasterRepository.findById(dto.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", dto.getCustomerId()));

        String orderNumber = orderNumberGenerator.generateNextOrderNumber();
        PurchaseOrder po = PurchaseOrder.builder()
                .orderNumber(orderNumber)
                .customer(customer)
                .orderTerms(dto.getOrderTerms())
                .customerPoNumber(dto.getCustomerPoNumber())
                .orderedDate(dto.getOrderedDate() != null ? dto.getOrderedDate() : LocalDate.now())
                .requiredDate(dto.getRequiredDate())
                .specialInstructions(dto.getSpecialInstructions())
                .quotationNumber(dto.getQuotationNumber())
                .enquiryNumber(dto.getEnquiryNumber())
                .status(OrderStatus.PENDING)
                .grandTotal(BigDecimal.ZERO)
                .build();

        BigDecimal grandTotal = BigDecimal.ZERO;
        int line = 1;
        for (OrderedItemDTO itemDto : dto.getOrderedItems()) {
            PartMaster part = partMasterRepository.findById(itemDto.getPartId())
                    .orElseThrow(() -> new ResourceNotFoundException("Part", itemDto.getPartId()));
            BigDecimal qty = itemDto.getQuantity();
            BigDecimal unitPrice = itemDto.getUnitPrice();
            BigDecimal total = qty.multiply(unitPrice).setScale(2, RoundingMode.HALF_UP);
            OrderedItem item = OrderedItem.builder()
                    .part(part)
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .totalPrice(total)
                    .lineNumber(line++)
                    .build();
            po.addOrderedItem(item);
            grandTotal = grandTotal.add(total);
        }
        po.setGrandTotal(grandTotal);
        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return toDTO(saved);
    }

    @Transactional
    public PurchaseOrderDTO update(Long id, PurchaseOrderDTO dto) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order", id));

        if (dto.getCustomerId() != null && !dto.getCustomerId().equals(po.getCustomer().getId())) {
            CustomerMaster customer = customerMasterRepository.findById(dto.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer", dto.getCustomerId()));
            po.setCustomer(customer);
        }
        if (dto.getOrderTerms() != null) po.setOrderTerms(dto.getOrderTerms());
        if (dto.getCustomerPoNumber() != null) po.setCustomerPoNumber(dto.getCustomerPoNumber());
        if (dto.getOrderedDate() != null) po.setOrderedDate(dto.getOrderedDate());
        if (dto.getRequiredDate() != null) po.setRequiredDate(dto.getRequiredDate());
        if (dto.getSpecialInstructions() != null) po.setSpecialInstructions(dto.getSpecialInstructions());
        if (dto.getQuotationNumber() != null) po.setQuotationNumber(dto.getQuotationNumber());
        if (dto.getEnquiryNumber() != null) po.setEnquiryNumber(dto.getEnquiryNumber());

        if (dto.getOrderedItems() != null && !dto.getOrderedItems().isEmpty()) {
            po.getOrderedItems().clear();
            BigDecimal grandTotal = BigDecimal.ZERO;
            int line = 1;
            for (OrderedItemDTO itemDto : dto.getOrderedItems()) {
                PartMaster part = partMasterRepository.findById(itemDto.getPartId())
                        .orElseThrow(() -> new ResourceNotFoundException("Part", itemDto.getPartId()));
                BigDecimal qty = itemDto.getQuantity();
                BigDecimal unitPrice = itemDto.getUnitPrice();
                BigDecimal total = qty.multiply(unitPrice).setScale(2, RoundingMode.HALF_UP);
                OrderedItem item = OrderedItem.builder()
                        .part(part)
                        .quantity(qty)
                        .unitPrice(unitPrice)
                        .totalPrice(total)
                        .lineNumber(line++)
                        .build();
                po.addOrderedItem(item);
                grandTotal = grandTotal.add(total);
            }
            po.setGrandTotal(grandTotal);
        }

        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return toDTO(saved);
    }

    @Transactional
    public PurchaseOrderDTO changeStatus(Long id, OrderStatus status) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order", id));
        po.setStatus(status);
        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return toDTO(saved);
    }

    public PurchaseOrderDTO getById(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order", id));
        return toDTO(po);
    }

    public List<PurchaseOrderDTO> list(OrderStatus status) {
        List<PurchaseOrder> list = status != null
                ? purchaseOrderRepository.findByStatusOrderByOrderedDateDesc(status)
                : purchaseOrderRepository.findAll();
        return list.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<PurchaseOrderDTO> search(String query) {
        if (query == null || query.trim().isEmpty()) {
            return list(null);
        }
        String q = query.trim();
        return purchaseOrderRepository.findByOrderNumberContainingOrCustomerPoNumberContainingOrderByOrderedDateDesc(q, q)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public String generateNextOrderNumber() {
        return orderNumberGenerator.generateNextOrderNumber();
    }

    private PurchaseOrderDTO toDTO(PurchaseOrder po) {
        CustomerMaster c = po.getCustomer();
        List<OrderedItemDTO> items = new ArrayList<>();
        if (po.getOrderedItems() != null) {
            for (OrderedItem oi : po.getOrderedItems()) {
                PartMaster p = oi.getPart();
                items.add(OrderedItemDTO.builder()
                        .id(oi.getId())
                        .partId(p.getId())
                        .partNumber(p.getPartNumber())
                        .partName(p.getPartName())
                        .uom(p.getUom())
                        .location(p.getLocation())
                        .quantity(oi.getQuantity())
                        .unitPrice(oi.getUnitPrice())
                        .totalPrice(oi.getTotalPrice())
                        .lineNumber(oi.getLineNumber())
                        .build());
            }
        }
        return PurchaseOrderDTO.builder()
                .id(po.getId())
                .orderNumber(po.getOrderNumber())
                .customerId(c.getId())
                .customerName(c.getCustomerName())
                .addressLine1(c.getAddressLine1())
                .addressLine2(c.getAddressLine2())
                .addressLine3(c.getAddressLine3())
                .phoneNumber(c.getPhoneNumber())
                .emailId(c.getEmailId())
                .gstNumber(c.getGstNumber())
                .orderTerms(po.getOrderTerms())
                .customerPoNumber(po.getCustomerPoNumber())
                .orderedDate(po.getOrderedDate())
                .requiredDate(po.getRequiredDate())
                .specialInstructions(po.getSpecialInstructions())
                .quotationNumber(po.getQuotationNumber())
                .enquiryNumber(po.getEnquiryNumber())
                .status(po.getStatus())
                .grandTotal(po.getGrandTotal())
                .orderedItems(items)
                .build();
    }
}
