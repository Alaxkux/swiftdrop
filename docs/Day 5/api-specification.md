
# SwiftDrop — API Specification

## 1. API Overview

Base URL (development):
http://localhost:5000/api/v1

Format: JSON

## 2. Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register |
| POST | /auth/login | Login |
| POST | /auth/logout | Logout |
| GET | /auth/me | Current user |

## 3. Deliveries

| Method | Endpoint | Description |
|---|---|---|
| POST | /deliveries | Create delivery |
| GET | /deliveries | List deliveries |
| GET | /deliveries/:id | Delivery details |
| GET | /deliveries/:id/history | Status history |

## 4. Rider Assignments

| Method | Endpoint | Description |
|---|---|---|
| GET | /rider/assignments | View assignments |
| POST | /assignments/:id/respond | Accept or reject |
| PATCH | /rider/availability | Update availability |

## 5. Tracking

| Method | Endpoint | Description |
|---|---|---|
| POST | /rider/location | Submit location |
| GET | /deliveries/:id/tracking | Retrieve tracking data |

## 6. Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | /admin/dashboard | Dashboard data |
| GET | /admin/assignments | Monitor assignments |
| POST | /admin/deliveries/:id/reassign | Reassign rider |

## 7. Response Format
    
Success:
{
  "success": true,
  "message": "Request successful",
  "data": {}
}

Error:
{
  "success": false,
  "message": "Request failed",
  "errors": []
}

## 8. Security

All protected endpoints must verify authentication
and enforce the appropriate permissions.