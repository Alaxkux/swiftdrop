
# SwiftDrop — Database Design

## 1. Database
PostgreSQL

## 2. ORM
Prisma

## 3. Design Approach
A relational database with a shared users
table and role-specific profile tables.

## 4. Core Tables
- users
- customer_profiles
- rider_profiles
- business_profiles
- deliveries
- delivery_locations
- assignments
- delivery_status_history

## 5. Supporting Tables
- payments
- notifications
- rider_location_history
- support_tickets
- audit_logs

## 6. Important Relationships
- One customer can create many deliveries.
- One business can create many deliveries.
- One delivery can have multiple assignment attempts.
- One rider can receive multiple assignments.
- One delivery can have multiple status history records.

## 7. Important Design Decisions
- Delivery and assignment records are separate.
- Current delivery status is stored on deliveries.
- Historical status changes are stored separately.
- User authentication is shared across portals.
- Role-specific information is stored in profile tables.

## 8. Open Questions
Record any design decisions that still need
to be validated or refined.