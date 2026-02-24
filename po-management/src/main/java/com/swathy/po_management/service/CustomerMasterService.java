package com.swathy.po_management.service;

import com.swathy.po_management.dto.CustomerMasterDTO;
import com.swathy.po_management.entity.CustomerMaster;
import com.swathy.po_management.entity.Salutation;
import com.swathy.po_management.exception.ResourceNotFoundException;
import com.swathy.po_management.repository.CustomerMasterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerMasterService {

    private final CustomerMasterRepository customerMasterRepository;

    @Transactional
    public CustomerMasterDTO create(CustomerMasterDTO dto) {
        CustomerMaster entity = toEntity(dto);
        entity.setId(null);
        CustomerMaster saved = customerMasterRepository.save(entity);
        return toDTO(saved);
    }

    @Transactional
    public CustomerMasterDTO update(Long id, CustomerMasterDTO dto) {
        CustomerMaster existing = customerMasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
        updateEntity(existing, dto);
        CustomerMaster saved = customerMasterRepository.save(existing);
        return toDTO(saved);
    }

    public CustomerMasterDTO getById(Long id) {
        CustomerMaster entity = customerMasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
        return toDTO(entity);
    }

    public List<CustomerMasterDTO> list() {
        return customerMasterRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<CustomerMasterDTO> searchByName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return list();
        }
        return customerMasterRepository.findByCustomerNameContainingIgnoreCaseOrderByCustomerName(name.trim())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    private CustomerMaster toEntity(CustomerMasterDTO dto) {
        return CustomerMaster.builder()
                .id(dto.getId())
                .customerName(dto.getCustomerName())
                .addressLine1(dto.getAddressLine1())
                .addressLine2(dto.getAddressLine2())
                .addressLine3(dto.getAddressLine3())
                .phoneNumber(dto.getPhoneNumber())
                .alternatePhoneNumber(dto.getAlternatePhoneNumber())
                .emailId(dto.getEmailId())
                .website(dto.getWebsite())
                .gstNumber(dto.getGstNumber())
                .personInCharge(dto.getPersonInCharge())
                .salutation(dto.getSalutation() != null ? dto.getSalutation() : Salutation.MR)
                .build();
    }

    private void updateEntity(CustomerMaster entity, CustomerMasterDTO dto) {
        if (dto.getCustomerName() != null) entity.setCustomerName(dto.getCustomerName());
        if (dto.getAddressLine1() != null) entity.setAddressLine1(dto.getAddressLine1());
        if (dto.getAddressLine2() != null) entity.setAddressLine2(dto.getAddressLine2());
        if (dto.getAddressLine3() != null) entity.setAddressLine3(dto.getAddressLine3());
        if (dto.getPhoneNumber() != null) entity.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getAlternatePhoneNumber() != null) entity.setAlternatePhoneNumber(dto.getAlternatePhoneNumber());
        if (dto.getEmailId() != null) entity.setEmailId(dto.getEmailId());
        if (dto.getWebsite() != null) entity.setWebsite(dto.getWebsite());
        if (dto.getGstNumber() != null) entity.setGstNumber(dto.getGstNumber());
        if (dto.getPersonInCharge() != null) entity.setPersonInCharge(dto.getPersonInCharge());
        if (dto.getSalutation() != null) entity.setSalutation(dto.getSalutation());
    }

    private CustomerMasterDTO toDTO(CustomerMaster e) {
        return CustomerMasterDTO.builder()
                .id(e.getId())
                .customerName(e.getCustomerName())
                .addressLine1(e.getAddressLine1())
                .addressLine2(e.getAddressLine2())
                .addressLine3(e.getAddressLine3())
                .phoneNumber(e.getPhoneNumber())
                .alternatePhoneNumber(e.getAlternatePhoneNumber())
                .emailId(e.getEmailId())
                .website(e.getWebsite())
                .gstNumber(e.getGstNumber())
                .personInCharge(e.getPersonInCharge())
                .salutation(e.getSalutation())
                .build();
    }
}
