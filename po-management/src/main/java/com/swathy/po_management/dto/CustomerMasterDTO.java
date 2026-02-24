package com.swathy.po_management.dto;

import com.swathy.po_management.entity.Salutation;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerMasterDTO {

    private Long id;

    @NotBlank(message = "Customer name is required")
    private String customerName;

    private String addressLine1;
    private String addressLine2;
    private String addressLine3;
    private String phoneNumber;
    private String alternatePhoneNumber;
    private String emailId;
    private String website;
    private String gstNumber;
    private String personInCharge;
    private Salutation salutation;
}
