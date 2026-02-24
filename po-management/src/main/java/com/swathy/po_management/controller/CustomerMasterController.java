package com.swathy.po_management.controller;

import com.swathy.po_management.dto.CustomerMasterDTO;
import com.swathy.po_management.service.CustomerMasterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class CustomerMasterController {

    private final CustomerMasterService customerMasterService;

    @PostMapping
    public ResponseEntity<CustomerMasterDTO> create(@Valid @RequestBody CustomerMasterDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerMasterService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerMasterDTO> update(@PathVariable Long id, @Valid @RequestBody CustomerMasterDTO dto) {
        return ResponseEntity.ok(customerMasterService.update(id, dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerMasterDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(customerMasterService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<CustomerMasterDTO>> list(@RequestParam(required = false) String search) {
        List<CustomerMasterDTO> list = search != null && !search.isBlank()
                ? customerMasterService.searchByName(search)
                : customerMasterService.list();
        return ResponseEntity.ok(list);
    }
}
