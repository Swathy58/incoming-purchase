-- =========================================================
-- Incoming Purchase Order Management System - PostgreSQL Schema
-- =========================================================

-- Drop tables in reverse dependency order (for clean reset)
DROP TABLE IF EXISTS ordered_item CASCADE;
DROP TABLE IF EXISTS purchase_order CASCADE;
DROP TABLE IF EXISTS part_master CASCADE;
DROP TABLE IF EXISTS customer_master CASCADE;
DROP TABLE IF EXISTS order_sequence CASCADE;

-- =========================================================
-- Customer Master
-- =========================================================
CREATE TABLE customer_master (
    id BIGSERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    address_line1 VARCHAR(500),
    address_line2 VARCHAR(500),
    address_line3 VARCHAR(500),
    phone_number VARCHAR(20),
    alternate_phone_number VARCHAR(20),
    email_id VARCHAR(255),
    website VARCHAR(255),
    gst_number VARCHAR(50),
    person_in_charge VARCHAR(100),
    salutation VARCHAR(10) DEFAULT 'MR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_customer_gst ON customer_master(gst_number) WHERE gst_number IS NOT NULL;
CREATE INDEX idx_customer_name ON customer_master(customer_name);

-- =========================================================
-- Part Master (migrated from Excel)
-- =========================================================
CREATE TABLE part_master (
    id BIGSERIAL PRIMARY KEY,
    part_number VARCHAR(100) NOT NULL UNIQUE,
    part_name VARCHAR(255),
    uom VARCHAR(50) DEFAULT 'PCS',
    location VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_part_number ON part_master(part_number);
CREATE INDEX idx_part_name ON part_master(part_name);

-- =========================================================
-- Order Sequence (Financial Year based auto-increment)
-- =========================================================
CREATE TABLE order_sequence (
    financial_year VARCHAR(20) PRIMARY KEY,
    last_sequence BIGINT DEFAULT 0
);

-- =========================================================
-- Purchase Order
-- =========================================================
CREATE TABLE purchase_order (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL REFERENCES customer_master(id),
    order_terms VARCHAR(500),
    customer_po_number VARCHAR(100),
    ordered_date DATE NOT NULL,
    required_date DATE,
    special_instructions TEXT,
    quotation_number VARCHAR(100),
    enquiry_number VARCHAR(100),
    status VARCHAR(20) DEFAULT 'PENDING',
    grand_total DECIMAL(19, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_order_number ON purchase_order(order_number);
CREATE INDEX idx_po_customer ON purchase_order(customer_id);
CREATE INDEX idx_po_status ON purchase_order(status);
CREATE INDEX idx_po_ordered_date ON purchase_order(ordered_date);

-- =========================================================
-- Ordered Items
-- =========================================================
CREATE TABLE ordered_item (
    id BIGSERIAL PRIMARY KEY,
    purchase_order_id BIGINT NOT NULL REFERENCES purchase_order(id) ON DELETE CASCADE,
    part_id BIGINT NOT NULL REFERENCES part_master(id),
    quantity DECIMAL(19, 4) NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(19, 4) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(19, 2) NOT NULL,
    line_number INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ordered_item_po ON ordered_item(purchase_order_id);
CREATE INDEX idx_ordered_item_part ON ordered_item(part_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Use EXECUTE PROCEDURE for PostgreSQL < 11 compatibility
CREATE TRIGGER customer_updated_at BEFORE UPDATE ON customer_master
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at();
CREATE TRIGGER part_updated_at BEFORE UPDATE ON part_master
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at();
CREATE TRIGGER po_updated_at BEFORE UPDATE ON purchase_order
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at();
