-- MultiMart Relational MySQL Seeding Script
-- Pre-seeding data for E-Commerce platform evaluation

USE multimart_db;

-- 1. Seed Users (with BCrypt hashed passwords equivalent to 'password123')
INSERT INTO users (id, name, email, password_hash, role) VALUES
('u_admin', 'System Admin', 'admin@multimart.com', '$2a$10$e0MYzXy6F4mUeN/gN26W5uU86N9h4D6z7bC4X7D8gH9i0j1k2l3m4', 'ADMIN'),
('u_vendor_tech', 'Aura Tech Store', 'aura@multimart.com', '$2a$10$e0MYzXy6F4mUeN/gN26W5uU86N9h4D6z7bC4X7D8gH9i0j1k2l3m4', 'VENDOR'),
('u_vendor_threads', 'Urban Threads', 'urban@multimart.com', '$2a$10$e0MYzXy6F4mUeN/gN26W5uU86N9h4D6z7bC4X7D8gH9i0j1k2l3m4', 'VENDOR'),
('u_customer_jane', 'Jane Doe', 'jane@multimart.com', '$2a$10$e0MYzXy6F4mUeN/gN26W5uU86N9h4D6z7bC4X7D8gH9i0j1k2l3m4', 'CUSTOMER');

-- 2. Seed Stores
INSERT INTO stores (id, user_id, store_name, status) VALUES
('store_tech', 'u_vendor_tech', 'Aura Electronics', 'APPROVED'),
('store_threads', 'u_vendor_threads', 'Urban Threads Outlet', 'APPROVED');

-- 3. Seed Products
INSERT INTO products (id, store_id, title, description, price, stock, category, image_url) VALUES
-- Tech products
('prod_1', 'store_tech', 'Aura Wireless Headphones', 'Active noise cancelling Bluetooth over-ear headphones with 40-hour battery life.', 129.99, 45, 'Electronics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop'),
('prod_2', 'store_tech', 'Minimalist Mechanical Keyboard', 'Compact 60% layout mechanical keyboard with tactile brown switches and RGB.', 89.99, 30, 'Electronics', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop'),
('prod_3', 'store_tech', 'Ergonomic Desk Lamp', 'Smart LED lamp with multi-angle adjustment, wireless charging pad, and scheduling.', 49.99, 80, 'Electronics', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop'),
-- Apparel products
('prod_4', 'store_threads', 'Classic Denim Jacket', 'Heavyweight raw denim jacket with button closures and side adjustment tabs.', 79.99, 25, 'Apparel', 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop'),
('prod_5', 'store_threads', 'Heavyweight Cotton Hoodie', 'Premium French terry cotton hoodie in neutral sand color with kangaroo pouch.', 59.99, 50, 'Apparel', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&auto=format&fit=crop'),
('prod_6', 'store_threads', 'Minimalist Leather Sneakers', 'Full-grain calfskin leather low-top sneakers in clean monochrome white.', 110.00, 15, 'Apparel', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop');

-- 4. Seed Reviews
INSERT INTO reviews (id, product_id, user_id, rating, comment) VALUES
('rev_1', 'prod_1', 'u_customer_jane', 5, 'Absolutely incredible sound quality. The noise cancelling is perfect for studying!'),
('rev_2', 'prod_2', 'u_customer_jane', 4, 'Very satisfying typing sound. Fits perfectly on my small desk.'),
('rev_3', 'prod_4', 'u_customer_jane', 5, 'Highly durable, heavy fabric that feels super high-end. Fits perfectly!');
