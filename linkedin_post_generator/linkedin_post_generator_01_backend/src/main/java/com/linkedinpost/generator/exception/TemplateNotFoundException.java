package com.linkedinpost.generator.exception;

public class TemplateNotFoundException extends RuntimeException {

    public TemplateNotFoundException(String templateId) {
        super("Prompt template not found: " + templateId);
    }
}
