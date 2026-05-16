package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.ConstructionMilestone;
import com.bsgated.model.ConstructionUpdate;
import com.bsgated.model.Project;
import com.bsgated.model.User;
import com.bsgated.repository.ConstructionMilestoneRepository;
import com.bsgated.repository.ConstructionUpdateRepository;
import com.bsgated.repository.ProjectRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.AuthenticatedUser;
import com.bsgated.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/construction")
public class ConstructionTrackingController {

    private final ConstructionMilestoneRepository milestoneRepository;
    private final ConstructionUpdateRepository updateRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ConstructionTrackingController(ConstructionMilestoneRepository milestoneRepository, ConstructionUpdateRepository updateRepository, ProjectRepository projectRepository, UserRepository userRepository) {
        this.milestoneRepository = milestoneRepository;
        this.updateRepository = updateRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        AuthenticatedUser currentUser = CurrentUser.get();
        return userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PostMapping("/project/{projectId}/milestones")
    public ResponseEntity<?> createMilestone(@PathVariable Long projectId, @RequestBody ConstructionMilestone milestone) {
        User builder = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));

        if (!project.getBuilder().getId().equals(builder.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this project.");
        }

        milestone.setProject(project);
        return ResponseEntity.ok(milestoneRepository.save(milestone));
    }

    @PostMapping("/milestones/{milestoneId}/updates")
    public ResponseEntity<?> addUpdate(@PathVariable Long milestoneId, @RequestBody ConstructionUpdate update) {
        User builder = getCurrentUser();
        ConstructionMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Milestone not found"));

        if (!milestone.getProject().getBuilder().getId().equals(builder.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this project.");
        }

        update.setMilestone(milestone);
        return ResponseEntity.ok(updateRepository.save(update));
    }

    @GetMapping("/project/{projectId}/milestones")
    public ResponseEntity<?> getProjectMilestones(@PathVariable Long projectId) {
        // Available to anyone (customers can see progress)
        return ResponseEntity.ok(milestoneRepository.findByProjectId(projectId));
    }

    @GetMapping("/milestones/{milestoneId}/updates")
    public ResponseEntity<?> getMilestoneUpdates(@PathVariable Long milestoneId) {
        return ResponseEntity.ok(updateRepository.findByMilestoneId(milestoneId));
    }
}
