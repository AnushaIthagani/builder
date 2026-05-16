package com.bsgated.controller;

import com.bsgated.exception.ApiException;
import com.bsgated.model.Project;
import com.bsgated.repository.ProjectRepository;
import com.bsgated.repository.TowerRepository;
import com.bsgated.repository.UnitRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/projects")
public class CustomerProjectController {

    private final ProjectRepository projectRepository;
    private final TowerRepository towerRepository;
    private final UnitRepository unitRepository;

    public CustomerProjectController(ProjectRepository projectRepository, TowerRepository towerRepository, UnitRepository unitRepository) {
        this.projectRepository = projectRepository;
        this.towerRepository = towerRepository;
        this.unitRepository = unitRepository;
    }

    @GetMapping
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(projectRepository.findAll());
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<Project> getProjectDetails(@PathVariable Long projectId) {
        return projectRepository.findById(projectId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{projectId}/towers")
    public ResponseEntity<?> getProjectTowers(@PathVariable Long projectId) {
        return ResponseEntity.ok(towerRepository.findByProjectId(projectId));
    }

    @GetMapping("/towers/{towerId}/units")
    public ResponseEntity<?> getTowerUnits(@PathVariable Long towerId) {
        return ResponseEntity.ok(unitRepository.findByTowerId(towerId));
    }
}
