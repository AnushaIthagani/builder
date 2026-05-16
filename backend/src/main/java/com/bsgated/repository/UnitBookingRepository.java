package com.bsgated.repository;

import com.bsgated.model.UnitBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UnitBookingRepository extends JpaRepository<UnitBooking, Long> {
    List<UnitBooking> findByCustomerId(Long customerId);
    List<UnitBooking> findByUnitId(Long unitId);
}
