# SwiftDrop — Software Requirements Specification

**Version:** 0.1  
**Project:** SwiftDrop  
**Project Type:** Logistics and Delivery Management Platform  
**Initial Coverage:** Lagos, Nigeria

## 1. Introduction

This document defines the functional and non-functional requirements of SwiftDrop. It outlines the expected system behaviour, user capabilities and quality standards.

## 2. User Roles

1. Customer
2. Delivery Rider
3. Business
4. Administrator

## 3. Functional Requirements

### 3.1 Customer Portal

- FR-01: Customer registration and login.
- FR-02: Customer profile management.
- FR-03: Delivery request creation.
- FR-04: Pickup and destination information submission.
- FR-05: Delivery price estimation.
- FR-06: Active delivery tracking.
- FR-07: Delivery status history.
- FR-08: Delivery history.
- FR-09: Notifications.
- FR-10: Payment records.

### 3.2 Rider Portal

- FR-11: Rider onboarding and login.
- FR-12: Rider profile and vehicle management.
- FR-13: Availability management.
- FR-14: Delivery assignment reception.
- FR-15: Assignment acceptance and rejection.
- FR-16: Pickup and destination information.
- FR-17: Delivery status updates.
- FR-18: GPS location sharing.
- FR-19: Completed delivery history.
- FR-20: Assignment notifications.

### 3.3 Admin Portal

- FR-21: Administrator authentication.
- FR-22: Operations dashboard.
- FR-23: Customer management.
- FR-24: Rider management.
- FR-25: Business management.
- FR-26: Delivery monitoring.
- FR-27: Rider availability monitoring.
- FR-28: Automatic assignment oversight.
- FR-29: Exceptional assignment intervention.
- FR-30: Failed and cancelled delivery management.
- FR-31: Transaction and report management.

### 3.4 Business Portal

- FR-32: Business registration and profile management.
- FR-33: Individual delivery creation.
- FR-34: Bulk delivery creation.
- FR-35: Multiple shipment monitoring.
- FR-36: Delivery history.
- FR-37: Payment records.
- FR-38: Delivery reports.

## 4. Non-Functional Requirements

- NFR-01: Passwords must be securely hashed.
- NFR-02: Role-based authorization must protect restricted resources.
- NFR-03: Common operations should respond promptly under normal load.
- NFR-04: The interface must support mobile, tablet and desktop screens.
- NFR-05: Delivery records must remain consistent.
- NFR-06: The architecture should support future expansion.
- NFR-07: Customer and rider information must be protected.
- NFR-08: The application should handle failures gracefully.
- NFR-09: The codebase should be maintainable and modular.
- NFR-10: Invalid delivery status transitions must be prevented.

## 5. Initial Feature Prioritization

### MVP

- Authentication and authorization.
- Customer delivery creation.
- Rider availability.
- Automatic rider assignment.
- Assignment acceptance and rejection.
- Delivery status updates.
- Admin delivery monitoring.
- Basic delivery tracking.
- Business individual delivery creation.
- Initial live GPS tracking implementation.
- Paystack test-mode payment integration.

### Secondary Features

- Bulk delivery creation.
- Advanced business reporting.
- Enhanced notifications.

### Future Enhancements

- Advanced route optimization.
- AI-powered logistics recommendations.
- Expansion across additional Nigerian states.
- Advanced operational analytics.

## 6. Acceptance Criteria

Each functional requirement must have testable acceptance criteria before implementation is considered complete.

Example: A customer can create a delivery request only when authenticated and when all required delivery information passes validation.

## 7. Constraints and Assumptions

- Initial operations will focus on Lagos, Nigeria.
- The application will have four distinct user portals.
- Rider assignment will be automated, with administrative oversight.
- Tracking will include delivery statuses and authorized live GPS updates.
- Payment processing will use a secure payment provider integration.

## 8. Document Status

This is an initial specification. Requirements will be refined during design, implementation and testing.