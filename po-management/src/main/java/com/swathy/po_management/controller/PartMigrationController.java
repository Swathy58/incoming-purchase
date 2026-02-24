package com.swathy.po_management.controller;

import com.swathy.po_management.dto.MigrationResultDTO;
import com.swathy.po_management.service.PartMigrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/migration")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PartMigrationController {

    private final PartMigrationService partMigrationService;

    @PostMapping("/parts/excel")
    public ResponseEntity<MigrationResultDTO> migratePartsFromExcel(@RequestParam("file") MultipartFile file) {
        MigrationResultDTO result = partMigrationService.migrateFromExcel(file);
        return ResponseEntity.ok(result);
    }
}
