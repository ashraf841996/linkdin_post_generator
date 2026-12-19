# LinkedIn Post Generator Backend

Spring Boot 3.5+ (Java 21, Maven) backend demonstrating reusable hook/structure prompt templates bound from `application.properties` via `@ConfigurationProperties`, Spring AI Google GenAI integration, Oracle 23ai persistence, and OpenAPI 3 / Swagger UI.

## Configuration Profiles (`.properties` only)

- `src/main/resources/application.properties` (defaults to `spring.profiles.active=sit` and defines `linkedin.prompts.*` templates)
- `src/main/resources/application-sit.properties`
- `src/main/resources/application-uat.properties`
- `src/main/resources/application-preprod.properties`
- `src/main/resources/application-production.properties`

Set environment variables before starting:

```bash
export GEMINI_API_KEY="your-api-key"
export ORACLE_DB_PASSWORD="oracle"
```

## Build & Run

```bash
mvn -DskipTests compile
mvn spring-boot:run
```

- API base URL: `http://localhost:8080/api/v1/linkedin`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI spec: `http://localhost:8080/v3/api-docs`

## Endpoints

- `GET /api/v1/linkedin/templates`
- `GET /api/v1/linkedin/posts`
- `POST /api/v1/linkedin/posts`
