package com.swathy.po_management.util;

import com.swathy.po_management.entity.PartMaster;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Reads Part Master data from Excel (.xlsx).
 * Supports flexible column mapping for: Part Number, Part Name, UOM, Location, Description.
 */
@Component
public class ExcelPartReader {

    private static final Set<String> PART_NUMBER_ALIASES = Set.of("part number", "part no", "part no.", "part#", "part_num", "partnumber");
    private static final Set<String> PART_NAME_ALIASES = Set.of("part name", "partname", "description", "item name", "item description");
    private static final Set<String> UOM_ALIASES = Set.of("uom", "unit of measure", "unit", "units", "qty unit");
    private static final Set<String> LOCATION_ALIASES = Set.of("location", "loc", "warehouse", "bin", "storage");

    public List<PartMaster> readParts(InputStream inputStream) {
        List<PartMaster> parts = new ArrayList<>();
        try (Workbook workbook = new XSSFWorkbook(inputStream)) {
            Sheet sheet = workbook.getSheetAt(0);
            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                throw new IllegalArgumentException("Excel file has no header row");
            }
            Map<String, Integer> columnMap = buildColumnMap(headerRow);
            int partNumberCol = columnMap.getOrDefault("partNumber", -1);
            if (partNumberCol < 0) {
                throw new IllegalArgumentException("Could not find Part Number column. Expected: Part Number, Part No, Part#, etc.");
            }
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                PartMaster part = parseRow(row, columnMap);
                if (part != null && part.getPartNumber() != null && !part.getPartNumber().trim().isEmpty()) {
                    parts.add(part);
                }
            }
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to read Excel: " + e.getMessage(), e);
        }
        return parts;
    }

    public List<PartMaster> readParts(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty or null");
        }
        String name = file.getOriginalFilename();
        if (name == null || (!name.endsWith(".xlsx") && !name.endsWith(".xls"))) {
            throw new IllegalArgumentException("Only .xlsx or .xls files are supported");
        }
        try {
            return readParts(file.getInputStream());
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to read file: " + e.getMessage(), e);
        }
    }

    private Map<String, Integer> buildColumnMap(Row headerRow) {
        Map<String, Integer> map = new HashMap<>();
        for (Cell cell : headerRow) {
            String header = getCellValue(cell).trim().toLowerCase();
            if (header.isEmpty()) continue;
            if (PART_NUMBER_ALIASES.stream().anyMatch(header::contains) || header.equals("part number")) {
                map.putIfAbsent("partNumber", cell.getColumnIndex());
            }
            if (PART_NAME_ALIASES.stream().anyMatch(header::contains) || header.equals("part name") || header.equals("description")) {
                map.putIfAbsent("partName", cell.getColumnIndex());
            }
            if (UOM_ALIASES.stream().anyMatch(header::contains) || header.equals("uom")) {
                map.putIfAbsent("uom", cell.getColumnIndex());
            }
            if (LOCATION_ALIASES.stream().anyMatch(header::contains) || header.equals("location")) {
                map.putIfAbsent("location", cell.getColumnIndex());
            }
        }
        return map;
    }

    private PartMaster parseRow(Row row, Map<String, Integer> columnMap) {
        String partNumber = getString(row, columnMap.get("partNumber"));
        if (partNumber == null || partNumber.trim().isEmpty()) return null;

        String partName = getString(row, columnMap.get("partName"));
        String uom = getString(row, columnMap.get("uom"));
        if (uom == null || uom.trim().isEmpty()) uom = "PCS";
        String location = getString(row, columnMap.get("location"));

        return PartMaster.builder()
                .partNumber(partNumber.trim())
                .partName(partName != null ? partName.trim() : null)
                .uom(uom.trim())
                .location(location != null ? location.trim() : null)
                .build();
    }

    private String getString(Row row, Integer colIndex) {
        if (colIndex == null || colIndex < 0) return null;
        Cell cell = row.getCell(colIndex);
        return getCellValue(cell);
    }

    private String getCellValue(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> {
                if (DateUtil.isCellDateFormatted(cell)) {
                    yield cell.getLocalDateTimeCellValue().toString();
                }
                double d = cell.getNumericCellValue();
                if (d == (long) d) yield String.valueOf((long) d);
                yield String.valueOf(d);
            }
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            case FORMULA -> {
                try {
                    yield String.valueOf(cell.getNumericCellValue());
                } catch (Exception e) {
                    yield cell.toString();
                }
            }
            default -> "";
        };
    }
}
