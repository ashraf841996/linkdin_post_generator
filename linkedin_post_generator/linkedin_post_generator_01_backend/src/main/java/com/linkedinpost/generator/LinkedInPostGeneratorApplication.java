package com.linkedinpost.generator;

import com.linkedinpost.generator.config.PromptLibraryProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(PromptLibraryProperties.class)
public class LinkedInPostGeneratorApplication {

    public static void main(String[] args) {
        SpringApplication.run(LinkedInPostGeneratorApplication.class, args);
    }
}
