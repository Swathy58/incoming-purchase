package com.swathy.po_management.controller;

import com.swathy.po_management.dto.PartMasterDTO;
import com.swathy.po_management.service.PartMasterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parts")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PartMasterController {

    private final PartMasterService partMasterService;

    @GetMapping("/{id}")
    public ResponseEntity<PartMasterDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(partMasterService.getById(id));
    }

    @GetMapping("/number/{partNumber}")
    public ResponseEntity<PartMasterDTO> getByPartNumber(@PathVariable String partNumber) {
        return ResponseEntity.ok(partMasterService.getByPartNumber(partNumber));
    }

    @GetMapping
    public ResponseEntity<List<PartMasterDTO>> list(@RequestParam(required = false) String search) {
        List<PartMasterDTO> list = search != null && !search.isBlank()
                ? partMasterService.search(search)
                : partMasterService.list();
        return ResponseEntity.ok(list);
    }
}
