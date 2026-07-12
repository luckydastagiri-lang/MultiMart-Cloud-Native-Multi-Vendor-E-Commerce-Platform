# 📑 MULTIMART MARKETPLACE: MINI-PROJECT REPORT
**Course Title:** Full-Stack Software Engineering Lab
**Academic Term:** June 2026

---

## 🎓 1. Title & Abstract
### **Project Title:** MultiMart Multi-Vendor Real-Time E-Commerce System
**Abstract:**  
MultiMart is a secure, interactive multi-vendor e-commerce web platform engineered using a high-performance **React 18** client, a **Java / Spring Boot** enterprise backend API server, and a **MySQL** relational database layer. The system streamlines online commerce by partitioning the marketplace into three distinct consumer personas: Customers (Buyers), Vendors (Sellers), and Administrators (Superusers). By incorporating secure Spring Security with JWT stateless authentication, enterprise Java Mail Sender SMTP integrations, database-level cascade triggers, and unified Git version control, MultiMart represents a production-ready system architecture for academic evaluation.

---

## 🎯 2. Project Objectives
1. **Persona Isolation**: Create distinctive, isolated portal dashboards for Customers, Vendors, and Admins utilizing Spring Security Role-Based Access Control (RBAC).
2. **Stateless JWT Authorization**: Integrate secure authentication using JWT tokens, generating custom claims to verify client requests on every incoming request.
3. **Relational Database Integrity**: Maintain absolute relational integrity across Users, Stores, Products, Orders, and Reviews using normalized MySQL constraints and foreign keys.
4. **Automated Transactional Emails**: Configure Spring Boot's native `JavaMailSender` to dynamically construct and dispatch HTML mail alerts for critical e-commerce milestones.
5. **Polished Single Page Experience**: Deliver a responsive and visually engaging user interface leveraging React, Tailwind CSS / Bootstrap styling, and Framer Motion transitions.

---

## 🧱 3. System Architecture
MultiMart adopts a decoupled, multi-tier Client-Server architecture:

```text
       ┌────────────────────────────────────────────────────────┐
       │                FRONTEND CLIENT (React)                 │
       │  ┌──────────────────────────────────────────────────┐  │
       │  │               Unified Header & Navbar            │  │
       │  └──────────────────────────────────────────────────┘  │
       │         ▲                   ▲                   ▲      │
       │         │ (Render)          │ (Render)          │ (Render)
       │  ┌──────────────┐    ┌──────────────┐    ┌──────────┐  │
       │  │ Customer View │    │  Vendor View  │    │Admin View│  │
       │  └──────────────┘    └──────────────┘    └──────────┘  │
       └─────────┬───────────────────▲───────────────────▲──────┘
                 │                   │                   │
                 │ JSON REST API     │ WebSocket Stream  │ SMTP Email
                 ▼                   ▼                   ▼
       ┌────────────────────────────────────────────────────────┐
       │             ENTERPRISE SERVER (Spring Boot)            │
       │  ┌──────────────────────────────────────────────────┐  │
       │  │         REST Controllers (@RestController)       │  │
       │  └──────────────────────────────────────────────────┘  │
       │  ┌──────────────────────────────────────────────────┐  │
       │  │       Spring Security Filters & JWT Guards       │  │
       │  └──────────────────────────────────────────────────┘  │
       │  ┌──────────────────────────────────────────────────┐  │
       │  │       JavaMailSender SMTP Notification Engine    │  │
       │  └──────────────────────────────────────────────────┘  │
       └─────────┬───────────────────────────────────────▲──────┘
                 │                                       │
                 ▼ SQL Queries (JPA / Hibernate)         ▲ Row Records / ResultSets
       ┌─────────────────────────────────────────────────┴──────┐
       │              RELATIONAL DATABASE (MySQL)               │
       └────────────────────────────────────────────────────────┘
```

---

## 🗄️ 4. Database Schema
The database schema consists of six core relational tables. Referential integrity constraints, primary keys, and index allocations are mapped through Hibernate annotations and DDL definitions:

```sql
-- Core Table Relationships
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('CUSTOMER', 'VENDOR', 'ADMIN'))
);

CREATE TABLE stores (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    store_name VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    store_id VARCHAR(50) NOT NULL,
    title VARCHAR(150) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    category VARCHAR(50) NOT NULL,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
);

CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PLACED',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🔍 5. Implementation Methodology

### **Spring Security Filter Chain & JWT Verification**
Incoming HTTP REST requests are parsed by a stateless security configuration. Public paths (such as `/api/auth/login` and `/api/products/list`) bypass interceptors, while workspace APIs require valid bearer tokens:
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf().disable()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .and()
            .authorizeHttpRequests()
            .requestMatchers("/api/auth/**", "/api/products/public/**").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .requestMatchers("/api/vendor/**").hasRole("VENDOR")
            .anyRequest().authenticated()
            .and()
            .addFilterBefore(new JwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

### **Enterprise Email Dispatch (`JavaMailSender`)**
Whenever critical state mutations occur (e.g., an admin approves a seller store, or a buyer submits an order), the server spawns an asynchronous service thread fetching SMTP details:
```java
@Service
public class EmailService {
    @Autowired
    private JavaMailSender mailSender;
    
    @Async
    public void sendTransactionalEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        mailSender.send(message);
    }
}
```

### **Git & GitHub Version Control**
The development cycle integrates strict GitHub pull-request standards. Branch isolation (`feature/auth`, `feature/inventory`, `feature/checkout`) guarantees stable main integrations, and `.gitignore` masks environmental database passwords and security keys.

---

## 📈 6. Expected Results & Conclusion
MultiMart fulfills all criteria for a premium, relational multi-vendor marketplace. By utilizing Spring Security with stateless JWT validation, the system guarantees low-overhead verification. The MySQL database constraints eliminate orphaned records, maintaining perfect relational state. The clean React frontend styled with Tailwind/Bootstrap delivers a modern interface. Ultimately, this architecture stands as a testament to best-practice full-stack system patterns.
