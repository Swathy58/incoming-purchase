package com.swathy.po_management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PartMasterDTO {

    private Long id;
    private String partNumber;
    private String partName;
    private String uom;
    private String location;
    private String description;
}
