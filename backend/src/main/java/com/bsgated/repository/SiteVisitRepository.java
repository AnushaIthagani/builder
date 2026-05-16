package com.bsgated.repository;

import com.bsgated.model.SiteVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SiteVisitRepository extends JpaRepository<SiteVisit, Long> {
    List<SiteVisit> findByCustomerId(Long customerId);
    List<SiteVisit> findByProjectId(Long projectId);
}
