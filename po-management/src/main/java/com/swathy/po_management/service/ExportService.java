package com.swathy.po_management.service;

import com.swathy.po_management.dto.PurchaseOrderDTO;
import com.swathy.po_management.entity.OrderStatus;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExportService {

    private final PurchaseOrderService purchaseOrderService;

    public byte[] exportToPdf(OrderStatus status) throws DocumentException, IOException {
        List<PurchaseOrderDTO> orders = purchaseOrderService.list(status);
        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, baos);
        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
        Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 9);

        document.add(new Paragraph("Purchase Orders Report", titleFont));
        document.add(new Paragraph(" "));
        document.add(new Paragraph("Status: " + (status != null ? status.name() : "All"), normalFont));
        document.add(new Paragraph(" "));

        for (PurchaseOrderDTO po : orders) {
            document.add(new Paragraph("Order: " + po.getOrderNumber() + " | Customer: " + po.getCustomerName() + " | Date: " + po.getOrderedDate() + " | Total: " + po.getGrandTotal(), normalFont));
            document.add(new Paragraph(" "));
        }

        document.close();
        return baos.toByteArray();
    }

    public byte[] exportToExcel(OrderStatus status) throws IOException {
        List<PurchaseOrderDTO> orders = purchaseOrderService.list(status);
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Purchase Orders");
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            int rowNum = 0;
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"Order Number", "Customer Name", "Customer PO Number", "Ordered Date", "Required Date", "Status", "Grand Total"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            for (PurchaseOrderDTO po : orders) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(po.getOrderNumber());
                row.createCell(1).setCellValue(po.getCustomerName() != null ? po.getCustomerName() : "");
                row.createCell(2).setCellValue(po.getCustomerPoNumber() != null ? po.getCustomerPoNumber() : "");
                row.createCell(3).setCellValue(po.getOrderedDate() != null ? po.getOrderedDate().toString() : "");
                row.createCell(4).setCellValue(po.getRequiredDate() != null ? po.getRequiredDate().toString() : "");
                row.createCell(5).setCellValue(po.getStatus() != null ? po.getStatus().name() : "");
                row.createCell(6).setCellValue(po.getGrandTotal() != null ? po.getGrandTotal().doubleValue() : 0);
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            return baos.toByteArray();
        }
    }
}
