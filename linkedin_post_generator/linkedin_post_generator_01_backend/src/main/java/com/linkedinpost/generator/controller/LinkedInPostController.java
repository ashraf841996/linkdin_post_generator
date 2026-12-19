package com.linkedinpost.generator.controller;

import com.linkedinpost.generator.dto.ApiErrorResponse;
import com.linkedinpost.generator.dto.CreatePostRequest;
import com.linkedinpost.generator.dto.PostResponse;
import com.linkedinpost.generator.dto.PromptTemplateResponse;
import com.linkedinpost.generator.service.LinkedInPostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/linkedin")
@Tag(name = "LinkedIn Post Generator", description = "Generate structured LinkedIn posts using @ConfigurationProperties prompt templates")
public class LinkedInPostController {

    private final LinkedInPostService postService;

    public LinkedInPostController(LinkedInPostService postService) {
        this.postService = postService;
    }

    @GetMapping("/templates")
    @Operation(
            summary = "List prompt templates",
            description = "Returns reusable LinkedIn hook and structure prompt templates bound from application.properties via @ConfigurationProperties."
    )
    @ApiResponse(
            responseCode = "200",
            description = "Configured prompt templates returned successfully",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = PromptTemplateResponse.class)))
    )
    public ResponseEntity<List<PromptTemplateResponse>> getTemplates() {
        return ResponseEntity.ok(postService.getTemplates());
    }

    @GetMapping("/posts")
    @Operation(
            summary = "List generated posts",
            description = "Returns persisted LinkedIn posts ordered from newest to oldest."
    )
    @ApiResponse(
            responseCode = "200",
            description = "Generated posts returned successfully",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = PostResponse.class)))
    )
    public ResponseEntity<List<PostResponse>> getPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    @PostMapping("/posts")
    @Operation(
            summary = "Generate and save a LinkedIn post",
            description = "Applies the selected prompt template from application.properties, generates a LinkedIn post with Spring AI (Google Gemini), and stores it in Oracle Database."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Post generated and persisted successfully",
                    content = @Content(schema = @Schema(implementation = PostResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation error in request payload",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Referenced prompt template ID was not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            )
    })
    public ResponseEntity<PostResponse> createPost(@Valid @RequestBody CreatePostRequest request) {
        PostResponse created = postService.generateAndSavePost(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
