# SwiftDrop — Login Page

**Project:** SwiftDrop  
**Feature:** User Authentication  
**Frontend:** React, Tailwind CSS  
**Route:** `/login`

## 1. Overview

The SwiftDrop login page allows registered users to securely access the delivery management platform. It provides a simple interface for users to enter their email and password and continue to their respective portals.

## 2. Design

The page follows the SwiftDrop design system:

- **Navy:** `#101C35`
- **Primary Blue:** `#2563EB`
- **Accent Orange:** `#F59E0B`
- **Background:** `#F3F4F6`
- **Typography:** Inter

The interface includes:
- SwiftDrop branding and tagline.
- Email input field.
- Password input field.
- Login button.
- Link to the account registration page.

## 3. Authentication Flow

1. The user enters their email and password.
2. The frontend sends the credentials to the backend through the shared API client.
3. The backend validates the credentials.
4. On successful authentication, the token is stored in browser storage.
5. The user is redirected to the appropriate portal based on their role.

Supported roles:
- Customer
- Rider
- Business
- Admin

## 4. Security

- Authentication is handled by the backend.
- Protected routes restrict access based on user roles.
- The API client attaches the authentication token to protected requests.
- The backend validates the token and permissions on every protected request.

**Note:** Frontend route protection is not a replacement for backend authorization. Token storage in `localStorage` is a security trade-off that should be reviewed before deployment.

## 5. Future Improvements

- Forgot password functionality.
- Password visibility toggle.
- Improved authentication feedback.
- Additional accessibility refinements.
- Review token storage before production deployment.

---

**Project:** SwiftDrop — Smart Delivery Management Platform.