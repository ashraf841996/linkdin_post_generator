package com.linkedinpost.generator.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "linkedin_posts")
public class LinkedInPost {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "linkedin_post_seq_gen")
    @SequenceGenerator(name = "linkedin_post_seq_gen", sequenceName = "linkedin_post_seq", allocationSize = 1)
    private Long id;

    @Column(name = "template_id", nullable = false, length = 80)
    private String templateId;

    @Column(name = "template_name", nullable = false, length = 120)
    private String templateName;

    @Column(name = "hook_type", nullable = false, length = 80)
    private String hookType;

    @Column(name = "topic", nullable = false, length = 300)
    private String topic;

    @Column(name = "audience", length = 200)
    private String audience;

    @Column(name = "tone", length = 120)
    private String tone;

    @Column(name = "author_name", nullable = false, length = 120)
    private String authorName;

    @Column(name = "author_headline", length = 220)
    private String authorHeadline;

    @Column(name = "hook_line", nullable = false, length = 500)
    private String hookLine;

    @Lob
    @Column(name = "content", nullable = false)
    private String content;

    @Column(name = "fold_preview", nullable = false, length = 400)
    private String foldPreview;

    @Column(name = "call_to_action", length = 500)
    private String callToAction;

    @Column(name = "hashtags", length = 400)
    private String hashtags;

    @Column(name = "character_count", nullable = false)
    private int characterCount;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTemplateId() {
        return templateId;
    }

    public void setTemplateId(String templateId) {
        this.templateId = templateId;
    }

    public String getTemplateName() {
        return templateName;
    }

    public void setTemplateName(String templateName) {
        this.templateName = templateName;
    }

    public String getHookType() {
        return hookType;
    }

    public void setHookType(String hookType) {
        this.hookType = hookType;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getAudience() {
        return audience;
    }

    public void setAudience(String audience) {
        this.audience = audience;
    }

    public String getTone() {
        return tone;
    }

    public void setTone(String tone) {
        this.tone = tone;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public String getAuthorHeadline() {
        return authorHeadline;
    }

    public void setAuthorHeadline(String authorHeadline) {
        this.authorHeadline = authorHeadline;
    }

    public String getHookLine() {
        return hookLine;
    }

    public void setHookLine(String hookLine) {
        this.hookLine = hookLine;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getFoldPreview() {
        return foldPreview;
    }

    public void setFoldPreview(String foldPreview) {
        this.foldPreview = foldPreview;
    }

    public String getCallToAction() {
        return callToAction;
    }

    public void setCallToAction(String callToAction) {
        this.callToAction = callToAction;
    }

    public String getHashtags() {
        return hashtags;
    }

    public void setHashtags(String hashtags) {
        this.hashtags = hashtags;
    }

    public int getCharacterCount() {
        return characterCount;
    }

    public void setCharacterCount(int characterCount) {
        this.characterCount = characterCount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
