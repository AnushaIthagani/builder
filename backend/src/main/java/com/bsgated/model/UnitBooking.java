package com.bsgated.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "unit_bookings")
public class UnitBooking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit_id")
    private Unit unit;

    @Column(columnDefinition = "TEXT")
    private String kycDocumentsJson;

    private String digitalSignatureUrl;

    private String status = "PENDING"; // PENDING, APPROVED, REJECTED, CANCELLED

    private Boolean softPossessionStatus = false;
    
    private String possessionLetterUrl;

    private LocalDateTime createdAt = LocalDateTime.now();

    public UnitBooking() {}

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }
    public Unit getUnit() { return unit; }
    public void setUnit(Unit unit) { this.unit = unit; }
    public String getKycDocumentsJson() { return kycDocumentsJson; }
    public void setKycDocumentsJson(String kycDocumentsJson) { this.kycDocumentsJson = kycDocumentsJson; }
    public String getDigitalSignatureUrl() { return digitalSignatureUrl; }
    public void setDigitalSignatureUrl(String digitalSignatureUrl) { this.digitalSignatureUrl = digitalSignatureUrl; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getSoftPossessionStatus() { return softPossessionStatus; }
    public void setSoftPossessionStatus(Boolean softPossessionStatus) { this.softPossessionStatus = softPossessionStatus; }
    public String getPossessionLetterUrl() { return possessionLetterUrl; }
    public void setPossessionLetterUrl(String possessionLetterUrl) { this.possessionLetterUrl = possessionLetterUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
