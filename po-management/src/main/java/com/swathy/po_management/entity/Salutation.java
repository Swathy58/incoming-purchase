package com.swathy.po_management.entity;

/**
 * Salutation for Person in Charge dropdown.
 */
public enum Salutation {
    MR("Mr."),
    MRS("Mrs."),
    MISS("Miss.");

    private final String display;

    Salutation(String display) {
        this.display = display;
    }

    public String getDisplay() {
        return display;
    }
}
