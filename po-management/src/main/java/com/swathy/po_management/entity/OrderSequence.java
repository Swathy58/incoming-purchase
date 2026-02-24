package com.swathy.po_management.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "order_sequence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderSequence {

    @Id
    @Column(name = "financial_year", length = 20)
    private String financialYear;

    @Column(name = "last_sequence")
    private Long lastSequence = 0L;
}
