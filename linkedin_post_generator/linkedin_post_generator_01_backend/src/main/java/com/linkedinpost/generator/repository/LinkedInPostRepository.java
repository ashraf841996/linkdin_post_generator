package com.linkedinpost.generator.repository;

import com.linkedinpost.generator.entity.LinkedInPost;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LinkedInPostRepository extends JpaRepository<LinkedInPost, Long> {

    List<LinkedInPost> findAllByOrderByCreatedAtDesc();
}
