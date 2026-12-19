package com.linkedinpost.generator.service;

import com.linkedinpost.generator.config.PromptLibraryProperties;
import com.linkedinpost.generator.dto.CreatePostRequest;
import com.linkedinpost.generator.dto.PostResponse;
import com.linkedinpost.generator.dto.PromptTemplateResponse;
import com.linkedinpost.generator.entity.LinkedInPost;
import com.linkedinpost.generator.exception.TemplateNotFoundException;
import com.linkedinpost.generator.repository.LinkedInPostRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class LinkedInPostService {

    private static final Pattern HASHTAG_PATTERN = Pattern.compile("#[A-Za-z0-9_]+");
    private static final String DEFAULT_AUTHOR = "Maya Lin";
    private static final String DEFAULT_HEADLINE = "VP of Engineering · Cloud Infrastructure & Developer Experience";

    private final PromptLibraryProperties promptLibrary;
    private final LinkedInPostRepository postRepository;
    private final ChatClient chatClient;

    public LinkedInPostService(
            PromptLibraryProperties promptLibrary,
            LinkedInPostRepository postRepository,
            ChatClient.Builder chatClientBuilder
    ) {
        this.promptLibrary = promptLibrary;
        this.postRepository = postRepository;
        this.chatClient = chatClientBuilder.build();
    }

    public List<PromptTemplateResponse> getTemplates() {
        return promptLibrary.getTemplates().stream()
                .map(PromptTemplateResponse::fromProperty)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(PostResponse::fromEntity)
                .toList();
    }

    @Transactional
    public PostResponse generateAndSavePost(CreatePostRequest request) {
        PromptLibraryProperties.PromptTemplate template = promptLibrary.findById(request.templateId().trim())
                .orElseThrow(() -> new TemplateNotFoundException(request.templateId()));

        String tone = hasText(request.tone()) ? request.tone().trim() : promptLibrary.getDefaultTone();
        String audience = hasText(request.audience()) ? request.audience().trim() : "Engineering, product, and leadership peers";
        String authorName = hasText(request.authorName()) ? request.authorName().trim() : DEFAULT_AUTHOR;
        String authorHeadline = hasText(request.authorHeadline()) ? request.authorHeadline().trim() : DEFAULT_HEADLINE;
        boolean includeCta = request.includeCallToAction() == null || request.includeCallToAction();
        boolean includeHashtags = request.includeHashtags() == null || request.includeHashtags();

        String systemMessage = buildSystemMessage(template, tone, includeCta, includeHashtags);
        String userMessage = buildUserMessage(request, template, audience);

        String rawContent = chatClient.prompt()
                .system(systemMessage)
                .user(userMessage)
                .call()
                .content();

        if (!hasText(rawContent)) {
            throw new IllegalStateException("The AI model returned an empty post response.");
        }

        String cleanedContent = rawContent.trim();
        String hookLine = extractHookLine(cleanedContent);
        String foldPreview = buildFoldPreview(cleanedContent, Math.min(template.getFoldTargetChars(), promptLibrary.getFoldCharacterLimit()));
        List<String> hashtags = includeHashtags ? extractHashtags(cleanedContent, promptLibrary.getMaxHashtags()) : List.of();
        String callToAction = includeCta ? extractCallToAction(cleanedContent) : "";

        LinkedInPost post = new LinkedInPost();
        post.setTemplateId(template.getId());
        post.setTemplateName(template.getName());
        post.setHookType(template.getHookType());
        post.setTopic(request.topic().trim());
        post.setAudience(audience);
        post.setTone(tone);
        post.setAuthorName(authorName);
        post.setAuthorHeadline(authorHeadline);
        post.setHookLine(hookLine);
        post.setContent(cleanedContent);
        post.setFoldPreview(foldPreview);
        post.setCallToAction(callToAction);
        post.setHashtags(String.join(" ", hashtags));
        post.setCharacterCount(cleanedContent.length());

        LinkedInPost saved = postRepository.save(post);
        return PostResponse.fromEntity(saved);
    }

    private String buildSystemMessage(
            PromptLibraryProperties.PromptTemplate template,
            String tone,
            boolean includeCta,
            boolean includeHashtags
    ) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an experienced LinkedIn ghostwriter. ");
        sb.append(template.getSystemPrompt()).append(" ");
        sb.append("Follow this post structure: ").append(template.getStructure()).append(" ");
        sb.append("Tone: ").append(tone).append(". ");
        sb.append("Keep the opening hook crisp and compelling within the first ")
                .append(template.getFoldTargetChars())
                .append(" characters so readers click '...see more'. ");
        sb.append("Write plain text ready to paste directly into LinkedIn—no Markdown bold (**), no surrounding quotes, and no preamble. ");
        sb.append(includeCta
                ? "End the body with one specific, natural closing question before any hashtags. "
                : "Do not add a closing call-to-action question. ");
        sb.append(includeHashtags
                ? "Finish with 3 to " + promptLibrary.getMaxHashtags() + " focused hashtags on the final line."
                : "Do not include any hashtags.");
        return sb.toString();
    }

    private String buildUserMessage(
            CreatePostRequest request,
            PromptLibraryProperties.PromptTemplate template,
            String audience
    ) {
        StringBuilder sb = new StringBuilder();
        sb.append("Template: ").append(template.getName()).append(" (").append(template.getHookType()).append(")\n");
        sb.append("Topic: ").append(request.topic().trim()).append("\n");
        sb.append("Target Audience: ").append(audience).append("\n");
        if (hasText(request.keyTakeaway())) {
            sb.append("Concrete Detail / Takeaway to weave in: ").append(request.keyTakeaway().trim()).append("\n");
        }
        return sb.toString();
    }

    private String extractHookLine(String content) {
        return Arrays.stream(content.split("\\R+"))
                .map(String::trim)
                .filter(line -> !line.isEmpty())
                .findFirst()
                .map(line -> line.length() > 480 ? line.substring(0, 480) : line)
                .orElse("");
    }

    private String buildFoldPreview(String content, int limit) {
        if (content.length() <= limit) {
            return content;
        }
        String slice = content.substring(0, limit);
        int lastSpace = slice.lastIndexOf(' ');
        if (lastSpace > limit / 2) {
            slice = slice.substring(0, lastSpace);
        }
        return slice.stripTrailing();
    }

    private List<String> extractHashtags(String content, int maxTags) {
        Matcher matcher = HASHTAG_PATTERN.matcher(content);
        List<String> tags = new ArrayList<>();
        while (matcher.find() && tags.size() < maxTags) {
            String tag = matcher.group();
            if (!tags.contains(tag)) {
                tags.add(tag);
            }
        }
        return tags;
    }

    private String extractCallToAction(String content) {
        List<String> nonEmptyLines = Arrays.stream(content.split("\\R+"))
                .map(String::trim)
                .filter(line -> !line.isEmpty() && !line.startsWith("#"))
                .toList();
        if (nonEmptyLines.isEmpty()) {
            return "";
        }
        String lastLine = nonEmptyLines.get(nonEmptyLines.size() - 1);
        return lastLine.length() > 480 ? lastLine.substring(0, 480) : lastLine;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
