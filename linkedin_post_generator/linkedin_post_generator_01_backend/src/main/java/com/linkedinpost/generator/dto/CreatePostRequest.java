package com.linkedinpost.generator.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Request payload to generate and persist a LinkedIn post using a configured prompt template")
public record CreatePostRequest(
        @Schema(description = "ID of the prompt template from application.properties", example = "contrarian-insight")
        @NotBlank(message = "templateId is required")
        @Size(max = 80, message = "templateId must not exceed 80 characters")
        String templateId,

        @Schema(description = "Core topic or thesis for the post", example = "Why platform teams should measure cognitive load instead of ticket velocity")
        @NotBlank(message = "topic is required")
        @Size(min = 5, max = 300, message = "topic must be between 5 and 300 characters")
        String topic,

        @Schema(description = "Intended reader persona", example = "Engineering Managers and Staff Engineers")
        @Size(max = 200, message = "audience must not exceed 200 characters")
        String audience,

        @Schema(description = "Optional writing tone override", example = "Direct, thoughtful, and practical")
        @Size(max = 120, message = "tone must not exceed 120 characters")
        String tone,

        @Schema(description = "Optional concrete takeaway or data point to weave in", example = "Cut onboarding PR time from 9 days to 2 days after simplifying our local setup.")
        @Size(max = 600, message = "keyTakeaway must not exceed 600 characters")
        String keyTakeaway,

        @Schema(description = "Author display name for the LinkedIn post record", example = "Maya Lin")
        @Size(max = 120, message = "authorName must not exceed 120 characters")
        String authorName,

        @Schema(description = "Author headline for the LinkedIn post record", example = "VP of Engineering · Cloud Infrastructure & Developer Experience")
        @Size(max = 220, message = "authorHeadline must not exceed 220 characters")
        String authorHeadline,

        @Schema(description = "Whether to include a closing call-to-action question", example = "true")
        Boolean includeCallToAction,

        @Schema(description = "Whether to append relevant hashtags", example = "true")
        Boolean includeHashtags
) {
}
