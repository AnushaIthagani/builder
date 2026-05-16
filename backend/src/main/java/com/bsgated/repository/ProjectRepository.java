package com.bsgated.repository;

import com.bsgated.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    /** Correct Spring Data JPA syntax: traverse builder → id */
    List<Project> findByBuilder_Id(Long builderId);

    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"towers", "towers.units"})
    java.util.List<Project> findAll();
}
