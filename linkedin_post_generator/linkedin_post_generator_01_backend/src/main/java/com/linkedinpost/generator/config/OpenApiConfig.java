package com.linkedinpost.generator.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI linkedInPostGeneratorOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("LinkedIn Post Generator API")
                        .version("v1")
                        .description("REST API for generating structured LinkedIn posts using reusable hook templates bound via @ConfigurationProperties and Spring AI.")
                        .contact(new Contact().name("LinkedIn Post Studio")));
    }
}
