package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.Unit;
import com.bsgated.model.UnitBooking;
import com.bsgated.model.User;
import com.bsgated.repository.UnitBookingRepository;
import com.bsgated.repository.UnitRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.AuthenticatedUser;
import com.bsgated.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final UnitBookingRepository unitBookingRepository;
    private final UnitRepository unitRepository;
    private final UserRepository userRepository;

    public BookingController(UnitBookingRepository unitBookingRepository, UnitRepository unitRepository, UserRepository userRepository) {
        this.unitBookingRepository = unitBookingRepository;
        this.unitRepository = unitRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        AuthenticatedUser currentUser = CurrentUser.get();
        return userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PostMapping("/unit/{unitId}")
    public ResponseEntity<?> bookUnit(@PathVariable Long unitId, @RequestBody UnitBooking booking) {
        User customer = getCurrentUser();
        Unit unit = unitRepository.findById(unitId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Unit not found"));

        if (!"AVAILABLE".equals(unit.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unit is not available for booking.");
        }

        booking.setCustomer(customer);
        booking.setUnit(unit);
        booking.setStatus("PENDING");
        
        // Update unit status
        unit.setStatus("BOOKED");
        unitRepository.save(unit);

        UnitBooking saved = unitBookingRepository.save(booking);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<?> getMyBookings() {
        User customer = getCurrentUser();
        return ResponseEntity.ok(unitBookingRepository.findByCustomerId(customer.getId()));
    }
    
    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveBooking(@PathVariable Long id) {
        // Assume builder approves it
        UnitBooking booking = unitBookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        
        booking.setStatus("APPROVED");
        Unit unit = booking.getUnit();
        unit.setStatus("SOLD");
        unitRepository.save(unit);
        
        return ResponseEntity.ok(unitBookingRepository.save(booking));
    }
}
