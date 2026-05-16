package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.PaymentInstallment;
import com.bsgated.model.PaymentTransaction;
import com.bsgated.model.UnitBooking;
import com.bsgated.model.User;
import com.bsgated.repository.PaymentInstallmentRepository;
import com.bsgated.repository.PaymentTransactionRepository;
import com.bsgated.repository.UnitBookingRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.AuthenticatedUser;
import com.bsgated.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentInstallmentRepository installmentRepository;
    private final PaymentTransactionRepository transactionRepository;
    private final UnitBookingRepository bookingRepository;
    private final UserRepository userRepository;

    public PaymentController(PaymentInstallmentRepository installmentRepository, PaymentTransactionRepository transactionRepository, UnitBookingRepository bookingRepository, UserRepository userRepository) {
        this.installmentRepository = installmentRepository;
        this.transactionRepository = transactionRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        AuthenticatedUser currentUser = CurrentUser.get();
        return userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PostMapping("/booking/{bookingId}/installments")
    public ResponseEntity<?> generateInstallments(@PathVariable Long bookingId, @RequestBody List<PaymentInstallment> installments) {
        User builder = getCurrentUser();
        if (!"BUILDER".equals(builder.getRole().toUpperCase())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only Builders can generate installments.");
        }

        UnitBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));

        installments.forEach(inst -> {
            inst.setBooking(booking);
            inst.setStatus("PENDING");
            installmentRepository.save(inst);
        });

        return ResponseEntity.ok(installments);
    }

    @GetMapping("/booking/{bookingId}/installments")
    public ResponseEntity<?> getInstallments(@PathVariable Long bookingId) {
        return ResponseEntity.ok(installmentRepository.findByBookingId(bookingId));
    }

    @PostMapping("/installments/{installmentId}/pay")
    public ResponseEntity<?> payInstallment(@PathVariable Long installmentId, @RequestBody PaymentTransaction transaction) {
        User customer = getCurrentUser();
        PaymentInstallment installment = installmentRepository.findById(installmentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Installment not found"));

        if (!installment.getBooking().getCustomer().getId().equals(customer.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this booking.");
        }

        // Mocking payment
        transaction.setInstallment(installment);
        transaction.setTransactionId(UUID.randomUUID().toString());
        PaymentTransaction savedTx = transactionRepository.save(transaction);

        // Update installment status
        installment.setStatus("PAID");
        installmentRepository.save(installment);

        // Check for soft possession (e.g., 80% paid)
        // Simplified check: builder updates it manually or we calculate percentage
        
        return ResponseEntity.ok(savedTx);
    }

    @PutMapping("/booking/{bookingId}/possession")
    public ResponseEntity<?> updatePossessionStatus(@PathVariable Long bookingId, @RequestBody Map<String, String> payload) {
        User builder = getCurrentUser();
        if (!"BUILDER".equals(builder.getRole().toUpperCase())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only Builders can update possession status.");
        }

        UnitBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));

        booking.setSoftPossessionStatus(Boolean.parseBoolean(payload.get("status")));
        if (payload.containsKey("letterUrl")) {
            booking.setPossessionLetterUrl(payload.get("letterUrl"));
        }

        return ResponseEntity.ok(bookingRepository.save(booking));
    }
}
