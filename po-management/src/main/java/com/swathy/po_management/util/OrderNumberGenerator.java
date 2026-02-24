package com.swathy.po_management.util;

import com.swathy.po_management.entity.OrderSequence;
import com.swathy.po_management.repository.OrderSequenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Year;

/**
 * Generates order numbers: ED-YYYY-YY-XXXX
 * Financial year (India): Apr 1 - Mar 31. E.g., 2024-25 for Apr 2024 - Mar 2025.
 */
@Component
@RequiredArgsConstructor
public class OrderNumberGenerator {

    private static final String PREFIX = "ED";
    private static final int SEQUENCE_PADDING = 4;

    private final OrderSequenceRepository orderSequenceRepository;

    @Transactional
    public String generateNextOrderNumber() {
        String fy = getCurrentFinancialYear();
        OrderSequence seq = orderSequenceRepository.findByFinancialYear(fy)
                .orElse(OrderSequence.builder().financialYear(fy).lastSequence(0L).build());
        seq.setLastSequence(seq.getLastSequence() + 1);
        orderSequenceRepository.save(seq);
        String padded = String.format("%0" + SEQUENCE_PADDING + "d", seq.getLastSequence());
        return PREFIX + "-" + fy + "-" + padded;
    }

    /**
     * Returns financial year string like "2024-25" (Apr 2024 - Mar 2025).
     */
    public static String getCurrentFinancialYear() {
        LocalDate now = LocalDate.now();
        int year = now.getYear();
        int month = now.getMonthValue();
        if (month >= 4) {
            int nextYear = (year % 100) + 1;
            return year + "-" + String.format("%02d", nextYear > 99 ? 0 : nextYear);
        } else {
            return (year - 1) + "-" + String.format("%02d", year % 100);
        }
    }
}
