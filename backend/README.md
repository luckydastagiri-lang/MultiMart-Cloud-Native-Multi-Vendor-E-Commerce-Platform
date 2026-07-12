# MultiMart Backend – Spring Boot & Spring Security API Server

This directory contains the enterprise-grade Spring Boot backend service, exposing REST endpoints for account authentication, product catalogs, customer carts, seller analytics, and administrative approvals.

## ⚡ Key Modules & Architecture

### 1. Spring Security & JWT Filters
- **Authentication Entrypoint**: Leverages JWT (JSON Web Tokens) for stateless authentication.
- **`JwtTokenProvider` & `JwtAuthenticationFilter`**: Intercepts, extracts, and validates Authorization tokens from HTTP request headers.
- **Role-Based Access Control (RBAC)**: Enforces access constraints on specific roles (`ROLE_CUSTOMER`, `ROLE_VENDOR`, `ROLE_ADMIN`) using annotation bindings like `@PreAuthorize("hasRole('ADMIN')")`.

### 2. Controller Layer (`@RestController`)
- **`AuthController`**: Handles customer and vendor user registrations, credentials checking, and JWT claims generation.
- **`ProductController`**: Exposes CRUD endpoints for products, including filters for categories, prices, and vendor store approvals.
- **`OrderController`**: Processes checkouts, deducts inventory, and stores transactions in MySQL database.
- **`AdminController`**: Oversees vendor onboarding reviews and approves or rejects store requests.

### 3. Services & Persistence Layers
- **Service Components (`@Service`)**: Handles core business logic, including transactional processing (`@Transactional`).
- **JPA Repositories (`JpaRepository<T, ID>`)**: Interfaces with MySQL, wrapping complex DB queries with Hibernate-generated SQL statements.

### 4. Enterprise Mail Dispatch (`JavaMailSender`)
- Leverages Spring's native `JavaMailSender` and SMTP transport protocol.
- Generates beautiful, responsive HTML emails using Thymeleaf rendering engine for transactional alerts (order placements, shipping dispatches, admin shop approvals).
