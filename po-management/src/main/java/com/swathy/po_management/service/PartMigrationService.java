package com.swathy.po_management.service;

import com.swathy.po_management.dto.MigrationResultDTO;
import com.swathy.po_management.dto.PartMasterDTO;
import com.swathy.po_management.entity.PartMaster;
import com.swathy.po_management.repository.PartMasterRepository;
import com.swathy.po_management.util.ExcelPartReader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PartMigrationService {

    private final PartMasterRepository partMasterRepository;
    private final ExcelPartReader excelPartReader;

    @Transactional
    public MigrationResultDTO migrateFromExcel(MultipartFile file) {
        List<PartMaster> parts = excelPartReader.readParts(file);
        MigrationResultDTO result = MigrationResultDTO.builder()
                .totalProcessed(parts.size())
                .inserted(0)
                .skippedDuplicate(0)
                .build();

        for (PartMaster part : parts) {
            try {
                if (partMasterRepository.existsByPartNumber(part.getPartNumber())) {
                    result.setSkippedDuplicate(result.getSkippedDuplicate() + 1);
                    continue;
                }
                PartMaster saved = partMasterRepository.save(part);
                result.setInserted(result.getInserted() + 1);
                result.getMigratedParts().add(toDTO(saved));
            } catch (Exception e) {
                result.getErrors().add("Part " + part.getPartNumber() + ": " + e.getMessage());
            }
        }
        return result;
    }

    private PartMasterDTO toDTO(PartMaster p) {
        return PartMasterDTO.builder()
                .id(p.getId())
                .partNumber(p.getPartNumber())
                .partName(p.getPartName())
                .uom(p.getUom())
                .location(p.getLocation())
                .description(p.getDescription())
                .build();
    }
}
