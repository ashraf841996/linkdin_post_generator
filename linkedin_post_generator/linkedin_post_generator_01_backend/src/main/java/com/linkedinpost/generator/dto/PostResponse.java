package com.linkedinpost.generator.dto;

import com.linkedinpost.generator.entity.LinkedInPost;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

@Schema(description = "Generated LinkedIn post record")
public record PostResponse(
        Long id,
        String templateId,
        String templateName,
        String hookType,
        String topic,
        String audience,
        String tone,
        String authorName,
        String authorHeadline,
        String hookLine,
        String content,
        String foldPreview,
        String callToAction,
        List<String> hashtags,
        int characterCount,
        Instant createdAt
) {
    public static PostResponse fromEntity(LinkedInPost post) {
        List<String> parsedTags = (post.getHashtags() == null || post.getHashtags().isBlank())
                ? List.of()
                : Arrays.stream(post.getHashtags().split("\\s+"))
                        .map(String::trim)
                        .filter(tag -> !tag.isEmpty())
                        .toList();

        return new PostResponse(
                post.getId(),
                post.getTemplateId(),
                post.getTemplateName(),
                post.getHookType(),
                post.getTopic(),
                post.getAudience(),
                post.getTone(),
                post.getAuthorName(),
                post.getAuthorHeadline(),
                post.getHookLine(),
                post.getContent(),
                post.getFoldPreview(),
                post.getCallToAction(),
                parsedTags,
                post.getCharacterCount(),
                post.getCreatedAt()
        );
    }
}
