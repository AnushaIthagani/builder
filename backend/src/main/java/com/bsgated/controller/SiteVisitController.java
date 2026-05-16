package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.Project;
import com.bsgated.model.SiteVisit;
import com.bsgated.model.User;
import com.bsgated.repository.ProjectRepository;
import com.bsgated.repository.SiteVisitRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.AuthenticatedUser;
import com.bsgated.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/site-visits")
public class SiteVisitController {

    private final SiteVisitRepository siteVisitRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public SiteVisitController(SiteVisitRepository siteVisitRepository, ProjectRepository projectRepository, UserRepository userRepository) {
        this.siteVisitRepository = siteVisitRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        AuthenticatedUser currentUser = CurrentUser.get();
        return userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PostMapping("/book/{projectId}")
    public ResponseEntity<?> bookSiteVisit(@PathVariable Long projectId, @RequestBody SiteVisit siteVisit) {
        User customer = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));

        siteVisit.setCustomer(customer);
        siteVisit.setProject(project);
        siteVisit.setStatus("REQUESTED");
        
        SiteVisit saved = siteVisitRepository.save(siteVisit);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/my-visits")
    public ResponseEntity<?> getMyVisits() {
        User customer = getCurrentUser();
        return ResponseEntity.ok(siteVisitRepository.findByCustomerId(customer.getId()));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<?> getProjectVisits(@PathVariable Long projectId) {
        User builder = getCurrentUser();
        if (!"BUILDER".equals(builder.getRole().toUpperCase())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only Builders can view this.");
        }
        return ResponseEntity.ok(siteVisitRepository.findByProjectId(projectId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> payload) {
        SiteVisit visit = siteVisitRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Visit not found"));
                
        // Allow builder or admin to update status
        visit.setStatus(payload.get("status"));
        return ResponseEntity.ok(siteVisitRepository.save(visit));
    }
}
