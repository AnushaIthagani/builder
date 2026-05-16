package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.Project;
import com.bsgated.model.Tower;
import com.bsgated.model.Unit;
import com.bsgated.model.User;
import com.bsgated.repository.ProjectRepository;
import com.bsgated.repository.TowerRepository;
import com.bsgated.repository.UnitRepository;
import com.bsgated.repository.UserRepository;
import com.bsgated.security.AuthenticatedUser;
import com.bsgated.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/builder")
public class BuilderProjectController {

    private final ProjectRepository projectRepository;
    private final TowerRepository towerRepository;
    private final UnitRepository unitRepository;
    private final UserRepository userRepository;

    public BuilderProjectController(ProjectRepository projectRepository, TowerRepository towerRepository, UnitRepository unitRepository, UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.towerRepository = towerRepository;
        this.unitRepository = unitRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentBuilder() {
        AuthenticatedUser currentUser = CurrentUser.get();
        if (!"BUILDER".equals(currentUser.role())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only Builders can access this resource.");
        }
        return userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Builder not found"));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        User builder = getCurrentBuilder();
        List<Project> projects = projectRepository.findByBuilder_Id(builder.getId());
        
        // Simple aggregate for dashboard
        int totalProjects = projects.size();
        int totalTowers = 0;
        int totalUnits = 0;
        
        for (Project p : projects) {
            totalTowers += p.getTowers() != null ? p.getTowers().size() : 0;
            if (p.getTowers() != null) {
                for (Tower t : p.getTowers()) {
                    totalUnits += t.getUnits() != null ? t.getUnits().size() : 0;
                }
            }
        }

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("totalProjects", totalProjects);
        dashboard.put("totalTowers", totalTowers);
        dashboard.put("totalUnits", totalUnits);
        dashboard.put("projects", projects);
        
        return ResponseEntity.ok(dashboard);
    }

    @PostMapping("/projects")
    public ResponseEntity<?> createProject(@RequestBody Project project) {
        User builder = getCurrentBuilder();
        project.setBuilder(builder);
        
        // Auto-approve projects for demo builder to show "immediately" in customer screen
        if ("9988776655".equals(builder.getPhone())) {
            project.setApprovalStatus("Approved");
        } else {
            project.setApprovalStatus("Pending");
        }
        
        Project savedProject = projectRepository.save(project);
        return ResponseEntity.ok(savedProject);
    }

    @GetMapping("/projects")
    public ResponseEntity<?> getProjects() {
        User builder = getCurrentBuilder();
        return ResponseEntity.ok(projectRepository.findByBuilder_Id(builder.getId()));
    }

    @PostMapping("/projects/{projectId}/towers")
    public ResponseEntity<?> createTower(@PathVariable Long projectId, @RequestBody Tower tower) {
        User builder = getCurrentBuilder();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
                
        if (!project.getBuilder().getId().equals(builder.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this project.");
        }
        
        tower.setProject(project);
        Tower savedTower = towerRepository.save(tower);
        return ResponseEntity.ok(savedTower);
    }

    @PostMapping("/towers/{towerId}/units")
    public ResponseEntity<?> createUnit(@PathVariable Long towerId, @RequestBody Unit unit) {
        User builder = getCurrentBuilder();
        Tower tower = towerRepository.findById(towerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tower not found"));
                
        if (!tower.getProject().getBuilder().getId().equals(builder.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this tower.");
        }

        unit.setTower(tower);
        Unit savedUnit = unitRepository.save(unit);
        return ResponseEntity.ok(savedUnit);
    }
}
