package com.swathy.po_management.service;

import com.swathy.po_management.util.OrderNumberGenerator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class OrderNumberGeneratorTest {

    @Autowired
    private OrderNumberGenerator orderNumberGenerator;

    @Test
    void generateNextOrderNumber_format() {
        String num = orderNumberGenerator.generateNextOrderNumber();
        assertNotNull(num);
        assertTrue(num.startsWith("ED-"));
        assertTrue(num.matches("ED-\\d{4}-\\d{2}-\\d{4}"));
    }

    @Test
    void getCurrentFinancialYear() {
        String fy = OrderNumberGenerator.getCurrentFinancialYear();
        assertNotNull(fy);
        assertTrue(fy.matches("\\d{4}-\\d{2}"));
    }
}
