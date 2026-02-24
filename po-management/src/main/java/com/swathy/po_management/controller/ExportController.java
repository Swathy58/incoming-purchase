package com.swathy.po_management.controller;

import com.swathy.po_management.entity.OrderStatus;
import com.swathy.po_management.service.ExportService;
import com.lowagie.text.DocumentException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ExportController {

    private final ExportService exportService;

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(required = false) OrderStatus status) throws DocumentException, IOException {
        byte[] pdf = exportService.exportToPdf(status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=purchase-orders.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/excel")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) OrderStatus status) throws IOException {
        byte[] excel = exportService.exportToExcel(status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=purchase-orders.xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excel);
    }
}
