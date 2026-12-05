# SwiftDrop — User Journeys & System Workflows

## 1. Introduction

This document describes how customers, riders, businesses and administrators interact with SwiftDrop and how the system processes delivery operations.

## 2. Customer Delivery Journey

1. Customer logs into SwiftDrop.
2. Customer selects Create Delivery.
3. Customer enters pickup information.
4. Customer enters destination information.
5. Customer provides recipient details.
6. Customer enters package information.
7. System calculates an estimated price.
8. Customer confirms the request.
9. System validates the information.
10. System creates the delivery record.
11. System generates a tracking reference.
12. System starts rider assignment.
13. Customer tracks delivery progress.
14. Customer receives delivery completion updates.

## 3. Automatic Rider Assignment Workflow

1. System receives a confirmed delivery request.
2. System identifies eligible riders.
3. System checks rider availability.
4. System checks vehicle compatibility.
5. System checks service area and location freshness.
6. System evaluates rider workload.
7. System ranks eligible riders.
8. System creates an assignment record for the selected rider.
9. System sends an assignment notification.
10. Rider accepts or rejects the assignment.
11. If accepted, assignment is confirmed.
12. If rejected or expired, another eligible rider is considered.
13. If no eligible rider remains, the administrator is notified.

## 4. Delivery Lifecycle

Pending → Assigned → Accepted → Picked up → In transit → Delivered

Exceptional states:

- Failed
- Cancelled
- Returned to sender

## 5. Exceptional Scenarios

### Rider Rejection
The system records the rejection and attempts to assign another eligible rider.

### Assignment Timeout
The system expires an unanswered assignment and considers another eligible rider.

### No Available Riders
The delivery remains unassigned and the administrator is notified.

### Failed Delivery
The rider records the failure and provides a reason. The administrator can review the case and determine the next action.

### Delivery Cancellation
The system validates whether cancellation is permitted based on the current delivery stage and records the cancellation.

## 6. Business Delivery Journey

1. Business user logs in.
2. Business user creates one or more delivery requests.
3. System validates the submitted information.
4. System creates delivery records.
5. System processes rider assignments.
6. Business user monitors shipment progress.
7. Business user reviews completed deliveries and records.

## 7. Administrator Journey

1. Administrator logs in.
2. Administrator views the operations dashboard.
3. Administrator monitors deliveries and rider availability.
4. Administrator reviews unassigned or problematic deliveries.
5. Administrator intervenes when necessary.
6. Administrator reviews delivery history and operational reports.

## 8. Important System Rules

- Only authorized users can access restricted delivery information.
- Only the assigned rider can respond to a particular assignment.
- Delivery status changes must follow valid transitions.
- Assignment attempts must be recorded separately from delivery records.
- Every important delivery status update must be timestamped.
- Failed and exceptional deliveries must have appropriate records and reasons.

## 9. Document Status

Initial workflow specification — Version 0.1.