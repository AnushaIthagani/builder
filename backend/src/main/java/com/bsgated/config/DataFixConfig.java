package com.bsgated.config;

import com.bsgated.model.Project;
import com.bsgated.repository.ProjectRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Temporary config to fix existing data.
 * Approves all "Pending" projects so they show up in the Customer Browse Units screen.
 */
@Configuration
public class DataFixConfig {

    private static final Logger log = LoggerFactory.getLogger(DataFixConfig.class);

    @Bean
    CommandLineRunner fixExistingProjects(ProjectRepository projectRepository) {
        return args -> {
            List<Project> pending = projectRepository.findAll().stream()
                    .filter(p -> "Pending".equalsIgnoreCase(p.getApprovalStatus()))
                    .toList();

            if (!pending.isEmpty()) {
                log.info("Found {} pending projects. Auto-approving for demo purposes...", pending.size());
                pending.forEach(p -> p.setApprovalStatus("Approved"));
                projectRepository.saveAll(pending);
                log.info("Successfully approved {} projects.", pending.size());
            } else {
                log.info("No pending projects found to fix.");
            }
        };
    }
}
