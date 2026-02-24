package com.swathy.po_management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MigrationResultDTO {

    private int totalProcessed;
    private int inserted;
    private int skippedDuplicate;
    private List<String> errors = new ArrayList<>();
    private List<PartMasterDTO> migratedParts = new ArrayList<>();

    public boolean hasErrors() {
        return !errors.isEmpty();
    }
}
