package com.bsgated.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.HashSet;

@Entity
@Table(name = "projects")
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "builder_id")
    @JsonIgnore
    private User builder;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String location;
    
    private String reraNumber;

    private String layoutPlanUrl;
    
    private String nocUrl;
    
    private String sanctionsUrl;
    
    @Column(columnDefinition = "TEXT")
    private String specs;

    private String approvalStatus = "Pending";

    private Integer towerCount;
    
    private Integer totalUnits;
    
    private Integer availableUnits;
    
    private String priceRange;
    
    @Column(length = 1000)
    private String coverImage;
    
    private String completionDate;

    private String status = "LIVE"; // DRAFT, LIVE

    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private Set<Tower> towers = new HashSet<>();

    public Project() {
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getBuilder() { return builder; }
    public void setBuilder(User builder) { this.builder = builder; }

    /** Exposed in JSON for convenience — SuperAdmin screens use this */
    @JsonProperty("builderId")
    public Long getBuilderId() { return builder != null ? builder.getId() : null; }

    @JsonProperty("builderName")
    public String getBuilderName() { return builder != null ? builder.getName() : null; }

    @JsonProperty("projectName")
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getReraNumber() { return reraNumber; }
    public void setReraNumber(String reraNumber) { this.reraNumber = reraNumber; }
    public String getLayoutPlanUrl() { return layoutPlanUrl; }
    public void setLayoutPlanUrl(String layoutPlanUrl) { this.layoutPlanUrl = layoutPlanUrl; }
    public String getNocUrl() { return nocUrl; }
    public void setNocUrl(String nocUrl) { this.nocUrl = nocUrl; }
    public String getSanctionsUrl() { return sanctionsUrl; }
    public void setSanctionsUrl(String sanctionsUrl) { this.sanctionsUrl = sanctionsUrl; }
    public String getSpecs() { return specs; }
    public void setSpecs(String specs) { this.specs = specs; }
    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }
    public Integer getTowerCount() { return towerCount; }
    public void setTowerCount(Integer towerCount) { this.towerCount = towerCount; }
    public Integer getTotalUnits() { return totalUnits; }
    public void setTotalUnits(Integer totalUnits) { this.totalUnits = totalUnits; }
    public Integer getAvailableUnits() { return availableUnits; }
    public void setAvailableUnits(Integer availableUnits) { this.availableUnits = availableUnits; }
    public String getPriceRange() { return priceRange; }
    public void setPriceRange(String priceRange) { this.priceRange = priceRange; }
    public String getCoverImage() { return coverImage; }
    public void setCoverImage(String coverImage) { this.coverImage = coverImage; }
    public String getCompletionDate() { return completionDate; }
    public void setCompletionDate(String completionDate) { this.completionDate = completionDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Set<Tower> getTowers() { return towers; }
    public void setTowers(Set<Tower> towers) { this.towers = towers; }
}
