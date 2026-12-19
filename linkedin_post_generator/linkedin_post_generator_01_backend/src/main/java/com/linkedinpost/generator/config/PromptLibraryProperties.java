package com.linkedinpost.generator.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Validated
@ConfigurationProperties(prefix = "linkedin.prompts")
public class PromptLibraryProperties {

    @NotBlank
    private String defaultTone = "Crisp, candid, and authoritative";

    @Min(80)
    private int foldCharacterLimit = 210;

    @Min(1)
    private int maxHashtags = 5;

    @Valid
    @NotEmpty
    private List<PromptTemplate> templates = new ArrayList<>();

    public String getDefaultTone() {
        return defaultTone;
    }

    public void setDefaultTone(String defaultTone) {
        this.defaultTone = defaultTone;
    }

    public int getFoldCharacterLimit() {
        return foldCharacterLimit;
    }

    public void setFoldCharacterLimit(int foldCharacterLimit) {
        this.foldCharacterLimit = foldCharacterLimit;
    }

    public int getMaxHashtags() {
        return maxHashtags;
    }

    public void setMaxHashtags(int maxHashtags) {
        this.maxHashtags = maxHashtags;
    }

    public List<PromptTemplate> getTemplates() {
        return templates;
    }

    public void setTemplates(List<PromptTemplate> templates) {
        this.templates = templates;
    }

    public Optional<PromptTemplate> findById(String templateId) {
        return templates.stream()
                .filter(template -> template.getId().equalsIgnoreCase(templateId))
                .findFirst();
    }

    public static class PromptTemplate {

        @NotBlank
        private String id;

        @NotBlank
        private String name;

        @NotBlank
        private String hookType;

        @NotBlank
        private String category;

        @NotBlank
        private String description;

        @NotBlank
        private String structure;

        @NotBlank
        private String systemPrompt;

        @Min(80)
        private int foldTargetChars = 200;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getHookType() {
            return hookType;
        }

        public void setHookType(String hookType) {
            this.hookType = hookType;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getStructure() {
            return structure;
        }

        public void setStructure(String structure) {
            this.structure = structure;
        }

        public String getSystemPrompt() {
            return systemPrompt;
        }

        public void setSystemPrompt(String systemPrompt) {
            this.systemPrompt = systemPrompt;
        }

        public int getFoldTargetChars() {
            return foldTargetChars;
        }

        public void setFoldTargetChars(int foldTargetChars) {
            this.foldTargetChars = foldTargetChars;
        }
    }
}
