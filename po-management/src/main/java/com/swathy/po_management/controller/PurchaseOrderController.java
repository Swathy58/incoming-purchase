package com.swathy.po_management.controller;

import com.swathy.po_management.dto.PurchaseOrderDTO;
import com.swathy.po_management.entity.OrderStatus;
import com.swathy.po_management.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PostMapping
    public ResponseEntity<PurchaseOrderDTO> create(@Valid @RequestBody PurchaseOrderDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(purchaseOrderService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseOrderDTO> update(@PathVariable Long id, @Valid @RequestBody PurchaseOrderDTO dto) {
        return ResponseEntity.ok(purchaseOrderService.update(id, dto));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<PurchaseOrderDTO> changeStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        return ResponseEntity.ok(purchaseOrderService.changeStatus(id, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<PurchaseOrderDTO>> list(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String search) {
        List<PurchaseOrderDTO> list;
        if (search != null && !search.isBlank()) {
            list = purchaseOrderService.search(search);
        } else {
            list = purchaseOrderService.list(status);
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/next-order-number")
    public ResponseEntity<String> getNextOrderNumber() {
        return ResponseEntity.ok(purchaseOrderService.generateNextOrderNumber());
    }
}
