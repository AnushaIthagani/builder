package com.bsgated.repository;

import com.bsgated.model.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRepository extends JpaRepository<MaintenanceRequest, Long> {

    // Resident — own requests
    List<MaintenanceRequest> findByResidentIdOrderByCreatedAtDesc(Long residentId);

    // Admin — all requests
    List<MaintenanceRequest> findAllByOrderByCreatedAtDesc();

    // Admin — by status
    List<MaintenanceRequest> findByStatusOrderByCreatedAtDesc(String status);

    // Vendor — assigned requests
    List<MaintenanceRequest> findByVendorIdOrderByCreatedAtDesc(Long vendorId);
}