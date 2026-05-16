package com.bsgated.service;

import com.bsgated.model.MaintenanceRequest;
import com.bsgated.model.User;
import com.bsgated.repository.MaintenanceRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.CurrentUser;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class MaintenanceService {

    private final MaintenanceRepository repo;
    private final UserRepository        userRepo;
    private final AuditService          auditService;

    public MaintenanceService(MaintenanceRepository repo,
                              UserRepository userRepo,
                              AuditService auditService) {
        this.repo         = repo;
        this.userRepo     = userRepo;
        this.auditService = auditService;
    }

    // ── 1. Resident: Submit request ────────────────────────────────────────
    public MaintenanceRequest submit(Map<String, Object> body) {
        var actor = CurrentUser.get();

        User resident = userRepo.findById(actor.id())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        MaintenanceRequest req = new MaintenanceRequest();
        req.setResidentId(actor.id());
        req.setResidentName(resident.getName());
        req.setUnit(str(body, "unit"));
        req.setTitle(str(body, "title"));
        req.setDescription(str(body, "description"));
        req.setCategory(str(body, "category"));
        req.setPriority(str(body, "priority"));
        req.setPreferredSlot(str(body, "preferredSlot"));
        req.setContactPref(str(body, "contactPref"));
        req.setStatus("SUBMITTED");

        MaintenanceRequest saved = repo.save(req);
        auditService.record("MAINTENANCE_SUBMITTED", "MAINTENANCE", String.valueOf(saved.getId()),
                "Resident=" + actor.id() + " category=" + saved.getCategory());
        return saved;
    }

    // ── 2. Admin: Request quote from vendor ────────────────────────────────
    public MaintenanceRequest requestQuote(Long id, Map<String, Object> body) {
        var actor = CurrentUser.get();
        MaintenanceRequest req = findOrThrow(id);

        req.setAdminId(actor.id());
        req.setAdminNote(str(body, "adminNote"));
        req.setVendorId(toLong(body, "vendorId"));
        req.setVendorName(str(body, "vendorName"));
        req.setStatus("QUOTE_REQUESTED");

        MaintenanceRequest saved = repo.save(req);
        auditService.record("QUOTE_REQUESTED", "MAINTENANCE", String.valueOf(id),
                "Vendor=" + saved.getVendorId());
        return saved;
    }

    // ── 3. Vendor: Send quote ──────────────────────────────────────────────
    public MaintenanceRequest sendQuote(Long id, Map<String, Object> body) {
        MaintenanceRequest req = findOrThrow(id);

        req.setQuoteAmount(toDouble(body, "amount"));
        req.setQuoteDescription(str(body, "description"));
        req.setQuoteEta(str(body, "eta"));
        req.setStatus("QUOTE_SENT_TO_RESIDENT");

        MaintenanceRequest saved = repo.save(req);
        auditService.record("QUOTE_SENT", "MAINTENANCE", String.valueOf(id),
                "Amount=" + saved.getQuoteAmount());
        return saved;
    }

    // ── 4. Resident: Accept or reject quote ────────────────────────────────
    public MaintenanceRequest respondToQuote(Long id, boolean accept) {
        MaintenanceRequest req = findOrThrow(id);

        req.setStatus(accept ? "QUOTE_ACCEPTED" : "SUBMITTED");  // reject → back to submitted
        MaintenanceRequest saved = repo.save(req);
        auditService.record(accept ? "QUOTE_ACCEPTED" : "QUOTE_REJECTED",
                "MAINTENANCE", String.valueOf(id), "");
        return saved;
    }

    // ── 5. Admin: Assign vendor (after resident accepts) ───────────────────
    public MaintenanceRequest assignVendor(Long id, Map<String, Object> body) {
        MaintenanceRequest req = findOrThrow(id);

        req.setVendorId(toLong(body, "vendorId"));
        req.setVendorName(str(body, "vendorName"));
        req.setStatus("VENDOR_ASSIGNED");

        MaintenanceRequest saved = repo.save(req);
        auditService.record("VENDOR_ASSIGNED", "MAINTENANCE", String.valueOf(id),
                "Vendor=" + saved.getVendorId());
        return saved;
    }

    // ── 6. Vendor: Schedule work ───────────────────────────────────────────
    public MaintenanceRequest schedule(Long id, Map<String, Object> body) {
        MaintenanceRequest req = findOrThrow(id);

        req.setScheduledDate(str(body, "scheduledDate"));
        req.setStatus("SCHEDULED");

        MaintenanceRequest saved = repo.save(req);
        auditService.record("WORK_SCHEDULED", "MAINTENANCE", String.valueOf(id),
                "Date=" + saved.getScheduledDate());
        return saved;
    }

    // ── 7. Vendor: Start work ──────────────────────────────────────────────
    public MaintenanceRequest startWork(Long id) {
        MaintenanceRequest req = findOrThrow(id);
        req.setStatus("IN_PROGRESS");
        MaintenanceRequest saved = repo.save(req);
        auditService.record("WORK_STARTED", "MAINTENANCE", String.valueOf(id), "");
        return saved;
    }

    // ── 8. Vendor: Complete work ───────────────────────────────────────────
    public MaintenanceRequest completeWork(Long id) {
        MaintenanceRequest req = findOrThrow(id);
        req.setStatus("COMPLETED");
        req.setCompletedAt(LocalDateTime.now());
        MaintenanceRequest saved = repo.save(req);
        auditService.record("WORK_COMPLETED", "MAINTENANCE", String.valueOf(id), "");
        return saved;
    }

    // ── 9. Resident: Verify work ───────────────────────────────────────────
    public MaintenanceRequest verify(Long id) {
        MaintenanceRequest req = findOrThrow(id);
        req.setStatus("VERIFIED");
        MaintenanceRequest saved = repo.save(req);
        auditService.record("WORK_VERIFIED", "MAINTENANCE", String.valueOf(id), "");
        return saved;
    }

    // ── 10. Admin: Confirm payment received ───────────────────────────────
    public MaintenanceRequest paymentReceived(Long id, Map<String, Object> body) {
        MaintenanceRequest req = findOrThrow(id);
        req.setFinalAmount(toDouble(body, "amount"));
        req.setPaymentReceivedAt(LocalDateTime.now());
        req.setStatus("PAYMENT_RECEIVED");
        MaintenanceRequest saved = repo.save(req);
        auditService.record("PAYMENT_RECEIVED", "MAINTENANCE", String.valueOf(id),
                "Amount=" + saved.getFinalAmount());
        return saved;
    }

    // ── 11. Admin: Close request ──────────────────────────────────────────
    public MaintenanceRequest close(Long id) {
        MaintenanceRequest req = findOrThrow(id);
        req.setStatus("CLOSED");
        req.setClosedAt(LocalDateTime.now());
        MaintenanceRequest saved = repo.save(req);
        auditService.record("REQUEST_CLOSED", "MAINTENANCE", String.valueOf(id), "");
        return saved;
    }

    // ── Reject (any stage) ────────────────────────────────────────────────
    public MaintenanceRequest reject(Long id, String reason) {
        MaintenanceRequest req = findOrThrow(id);
        req.setStatus("REJECTED");
        req.setAdminNote(reason);
        MaintenanceRequest saved = repo.save(req);
        auditService.record("REQUEST_REJECTED", "MAINTENANCE", String.valueOf(id),
                "Reason=" + reason);
        return saved;
    }

    // ── Queries ───────────────────────────────────────────────────────────
    public List<MaintenanceRequest> getMyRequests() {
        var actor = CurrentUser.get();
        return repo.findByResidentIdOrderByCreatedAtDesc(actor.id());
    }

    public List<MaintenanceRequest> getAllRequests() {
        return repo.findAllByOrderByCreatedAtDesc();
    }

    public List<MaintenanceRequest> getByStatus(String status) {
        return repo.findByStatusOrderByCreatedAtDesc(status.toUpperCase());
    }

    public List<MaintenanceRequest> getMyVendorRequests() {
        var actor = CurrentUser.get();
        return repo.findByVendorIdOrderByCreatedAtDesc(actor.id());
    }

    public MaintenanceRequest getById(Long id) {
        return findOrThrow(id);
    }

    // ── Helpers ───────────────────────────────────────────────────────────
    private MaintenanceRequest findOrThrow(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new IllegalStateException("Maintenance request not found: " + id));
    }

    private String str(Map<String, Object> body, String key) {
        Object v = body.get(key);
        return v != null ? v.toString() : null;
    }

    private Long toLong(Map<String, Object> body, String key) {
        Object v = body.get(key);
        if (v == null) return null;
        if (v instanceof Number) return ((Number) v).longValue();
        try { return Long.parseLong(v.toString()); } catch (Exception e) { return null; }
    }

    private Double toDouble(Map<String, Object> body, String key) {
        Object v = body.get(key);
        if (v == null) return null;
        if (v instanceof Number) return ((Number) v).doubleValue();
        try { return Double.parseDouble(v.toString()); } catch (Exception e) { return null; }
    }
}