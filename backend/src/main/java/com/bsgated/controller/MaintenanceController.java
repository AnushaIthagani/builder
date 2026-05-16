package com.bsgated.controller;

import com.bsgated.model.MaintenanceRequest;
import com.bsgated.service.MaintenanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/maintenance")
@CrossOrigin(origins = "*")
public class MaintenanceController {

    private final MaintenanceService service;

    public MaintenanceController(MaintenanceService service) {
        this.service = service;
    }

    // ── RESIDENT ──────────────────────────────────────────────────────────

    // 1. Submit new request
    @PostMapping("/submit")
    public ResponseEntity<?> submit(@RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.submit(body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // Get my requests (resident)
    @GetMapping("/my")
    public ResponseEntity<?> myRequests() {
        try {
            List<MaintenanceRequest> list = service.getMyRequests();
            return ResponseEntity.ok(Map.of("success", true, "data", list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 4. Resident accept/reject quote
    @PutMapping("/{id}/respond-quote")
    public ResponseEntity<?> respondToQuote(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            boolean accept = Boolean.TRUE.equals(body.get("accept"));
            MaintenanceRequest req = service.respondToQuote(id, accept);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 9. Resident verify completed work
    @PutMapping("/{id}/verify")
    public ResponseEntity<?> verify(@PathVariable Long id) {
        try {
            MaintenanceRequest req = service.verify(id);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // ── ADMIN ─────────────────────────────────────────────────────────────

    // Get all requests (admin)
    @GetMapping("/all")
    public ResponseEntity<?> allRequests() {
        try {
            List<MaintenanceRequest> list = service.getAllRequests();
            return ResponseEntity.ok(Map.of("success", true, "data", list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // Get by status (admin)
    @GetMapping("/status/{status}")
    public ResponseEntity<?> byStatus(@PathVariable String status) {
        try {
            List<MaintenanceRequest> list = service.getByStatus(status);
            return ResponseEntity.ok(Map.of("success", true, "data", list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // Get single request
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            MaintenanceRequest req = service.getById(id);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 2. Admin request quote from vendor
    @PutMapping("/{id}/request-quote")
    public ResponseEntity<?> requestQuote(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.requestQuote(id, body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 5. Admin assign vendor (after resident accepts quote)
    @PutMapping("/{id}/assign-vendor")
    public ResponseEntity<?> assignVendor(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.assignVendor(id, body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 10. Admin confirm payment received
    @PutMapping("/{id}/payment-received")
    public ResponseEntity<?> paymentReceived(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.paymentReceived(id, body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 11. Admin close request
    @PutMapping("/{id}/close")
    public ResponseEntity<?> close(@PathVariable Long id) {
        try {
            MaintenanceRequest req = service.close(id);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // Reject (any stage)
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            String reason = body.get("reason") != null ? body.get("reason").toString() : "";
            MaintenanceRequest req = service.reject(id, reason);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // ── VENDOR ────────────────────────────────────────────────────────────

    // Get vendor's assigned requests
    @GetMapping("/vendor/my")
    public ResponseEntity<?> vendorRequests() {
        try {
            List<MaintenanceRequest> list = service.getMyVendorRequests();
            return ResponseEntity.ok(Map.of("success", true, "data", list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 3. Vendor send quote
    @PutMapping("/{id}/send-quote")
    public ResponseEntity<?> sendQuote(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.sendQuote(id, body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 6. Vendor schedule work
    @PutMapping("/{id}/schedule")
    public ResponseEntity<?> schedule(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        try {
            MaintenanceRequest req = service.schedule(id, body);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 7. Vendor start work
    @PutMapping("/{id}/start")
    public ResponseEntity<?> startWork(@PathVariable Long id) {
        try {
            MaintenanceRequest req = service.startWork(id);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // 8. Vendor complete work
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeWork(@PathVariable Long id) {
        try {
            MaintenanceRequest req = service.completeWork(id);
            return ResponseEntity.ok(Map.of("success", true, "data", req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}