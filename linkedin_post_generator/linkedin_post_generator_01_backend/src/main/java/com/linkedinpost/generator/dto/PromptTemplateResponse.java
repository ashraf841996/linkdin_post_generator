package com.linkedinpost.generator.dto;

import com.linkedinpost.generator.config.PromptLibraryProperties;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Reusable LinkedIn hook and structure prompt template loaded from application.properties")
public record PromptTemplateResponse(
        String id,
        String name,
        String hookType,
        String category,
        String description,
        String structure,
        int foldTargetChars
) {
    public static PromptTemplateResponse fromProperty(PromptLibraryProperties.PromptTemplate template) {
        return new PromptTemplateResponse(
                template.getId(),
                template.getName(),
                template.getHookType(),
                template.getCategory(),
                template.getDescription(),
                template.getStructure(),
                template.getFoldTargetChars()
        );
    }
}
