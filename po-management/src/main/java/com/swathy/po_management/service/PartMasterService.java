package com.swathy.po_management.service;

import com.swathy.po_management.dto.PartMasterDTO;
import com.swathy.po_management.entity.PartMaster;
import com.swathy.po_management.exception.ResourceNotFoundException;
import com.swathy.po_management.repository.PartMasterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PartMasterService {

    private final PartMasterRepository partMasterRepository;

    public PartMasterDTO getById(Long id) {
        PartMaster entity = partMasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Part", id));
        return toDTO(entity);
    }

    public PartMasterDTO getByPartNumber(String partNumber) {
        PartMaster entity = partMasterRepository.findByPartNumber(partNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Part with number: " + partNumber));
        return toDTO(entity);
    }

    public List<PartMasterDTO> list() {
        return partMasterRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PartMasterDTO> search(String query) {
        if (query == null || query.trim().isEmpty()) {
            return list();
        }
        String q = query.trim();
        return partMasterRepository.findByPartNumberContainingOrPartNameContainingIgnoreCaseOrderByPartNumber(q, q)
                .stream().map(this::toDTO).collect(Collectors.toList());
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
