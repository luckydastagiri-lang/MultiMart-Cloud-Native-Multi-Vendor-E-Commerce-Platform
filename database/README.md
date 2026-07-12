# MultiMart Database Layer (MySQL)

This directory houses the schema creation and initial seeding scripts for the **MySQL Relational Database** layer.

## 📊 Design & Mechanism

The database follows a fully normalized, relational schema designed for e-commerce integrity, foreign key cascading, and performant indexes.

- **`schema.sql`**: Contains the Data Definition Language (DDL) scripts for building tables, primary keys, auto-increments, unique constraints, and foreign key relationships.
- **`seeds.sql`**: Pre-seeds the database with test profiles (Admins, Vendors, Customers), dynamic multi-category e-commerce inventories, and sample transactions to enable immediate platform evaluation.

## 🏛️ Schema Entity Relationship Map

- **`users` Table**: Stores buyer, vendor, and administrator account credentials.
- **`stores` Table**: Links to `users` representing approved merchant spaces.
- **`products` Table**: Belongs to a merchant `store_id` and tracks inventory stock counts.
- **`orders` Table**: Records customer purchases and tracks delivery status.
- **`order_items` Table**: Normalized association linking multiple products to a single parent order.
- **`reviews` Table**: Records customer feedback on purchased items.
