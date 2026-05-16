package com.bsgated.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "maintenance_requests")
public class MaintenanceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Resident info ──────────────────────────────────────────────────────
    @Column(nullable = false)
    private Long residentId;

    private String residentName;
    private String unit;

    // ── Request details ────────────────────────────────────────────────────
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String category;   // Plumbing, Electrical, etc.
    private String priority;   // Low, Medium, High, Urgent
    private String preferredSlot;
    private String contactPref;

    // ── Status ─────────────────────────────────────────────────────────────
    // SUBMITTED → QUOTE_REQUESTED → QUOTE_SENT_TO_RESIDENT → QUOTE_ACCEPTED
    // → VENDOR_ASSIGNED → SCHEDULED → IN_PROGRESS → COMPLETED
    // → VERIFIED → PAYMENT_RECEIVED → CLOSED | REJECTED
    @Column(nullable = false)
    private String status = "SUBMITTED";

    // ── Admin ──────────────────────────────────────────────────────────────
    private Long   adminId;
    private String adminNote;

    // ── Vendor ─────────────────────────────────────────────────────────────
    private Long   vendorId;
    private String vendorName;
    private String scheduledDate;

    // ── Quote ──────────────────────────────────────────────────────────────
    private Double quoteAmount;
    private String quoteDescription;
    private String quoteEta;

    // ── Payment ────────────────────────────────────────────────────────────
    private Double finalAmount;
    private LocalDateTime paymentReceivedAt;

    // ── Timestamps ─────────────────────────────────────────────────────────
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;
    private LocalDateTime closedAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public Long getId() { return id; }

    public Long getResidentId() { return residentId; }
    public void setResidentId(Long residentId) { this.residentId = residentId; }

    public String getResidentName() { return residentName; }
    public void setResidentName(String residentName) { this.residentName = residentName; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getPreferredSlot() { return preferredSlot; }
    public void setPreferredSlot(String preferredSlot) { this.preferredSlot = preferredSlot; }

    public String getContactPref() { return contactPref; }
    public void setContactPref(String contactPref) { this.contactPref = contactPref; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getAdminId() { return adminId; }
    public void setAdminId(Long adminId) { this.adminId = adminId; }

    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }

    public Long getVendorId() { return vendorId; }
    public void setVendorId(Long vendorId) { this.vendorId = vendorId; }

    public String getVendorName() { return vendorName; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }

    public String getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(String scheduledDate) { this.scheduledDate = scheduledDate; }

    public Double getQuoteAmount() { return quoteAmount; }
    public void setQuoteAmount(Double quoteAmount) { this.quoteAmount = quoteAmount; }

    public String getQuoteDescription() { return quoteDescription; }
    public void setQuoteDescription(String quoteDescription) { this.quoteDescription = quoteDescription; }

    public String getQuoteEta() { return quoteEta; }
    public void setQuoteEta(String quoteEta) { this.quoteEta = quoteEta; }

    public Double getFinalAmount() { return finalAmount; }
    public void setFinalAmount(Double finalAmount) { this.finalAmount = finalAmount; }

    public LocalDateTime getPaymentReceivedAt() { return paymentReceivedAt; }
    public void setPaymentReceivedAt(LocalDateTime paymentReceivedAt) { this.paymentReceivedAt = paymentReceivedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public LocalDateTime getClosedAt() { return closedAt; }
    public void setClosedAt(LocalDateTime closedAt) { this.closedAt = closedAt; }
}