
# SwiftDrop — System Architecture

## 1. Overview

SwiftDrop is a logistics and delivery management platform
connecting customers, riders, businesses and administrators.

The system will use a client-server architecture.

## 2. Technology Stack

- Frontend: React.js
- Styling: Tailwind CSS
- Backend: Node.js and Express.js
- Database: PostgreSQL
- ORM: Prisma
- Real-time communication: Socket.IO
- Maps: Mapbox or Google Maps
- Payments: Paystack
- File storage: Cloudinary (where required)

## 3. Architecture Components

### Frontend
Four role-based portals:
- Customer Portal
- Rider Portal
- Business Portal
- Admin Portal

### Backend
A central Express.js application responsible for:
- Authentication and authorization
- User management
- Delivery management
- Rider assignment
- Tracking
- Payments
- Notifications
- Administration

### Database
PostgreSQL stores application data.
Prisma provides database access and schema management.

### Real-time Services
Socket.IO will support live location and status updates.

### External Integrations
Maps, payment processing and file storage will
be integrated through the backend where appropriate.

## 4. Security

- Validate incoming requests.
- Enforce role-based access control.
- Hash passwords securely.
- Protect sensitive endpoints.
- Verify payment transactions on the server.
- Restrict access to delivery and location information.

## 5. Architectural Decisions

- One central backend serves all four portals.
- PostgreSQL is the primary database.
- REST APIs handle standard application operations.
- Socket.IO handles real-time events.
- Delivery records and assignment attempts are separate entities.
