SwiftDrop --- Day 11: Authentication
Overview
Day 11 introduces authentication and role-based authorization to the
SwiftDrop API.

The authentication flow allows customers, riders, and businesses to
create accounts and log in. After a successful login or registration,
the API returns a JSON Web Token (JWT) that the client can send with
requests to protected endpoints.

Authorization is handled separately from authentication. A user may be
logged in but still be blocked from an action if their account role does
not have permission.
What was built
- User registration with input validation.
- User login with password verification.
- Password hashing using bcryptjs.
- JWT creation and verification using jsonwebtoken.
- Request validation using Zod.
- Authentication middleware for protected routes.
- Role-checking middleware for restricted routes.
- A current-user endpoint at GET /api/v1/auth/me.
- Centralized handling for common API errors.
- Health-check and database-health endpoints.
Authentication and authorization
Authentication answers: Who are you?

Authorization answers: What are you allowed to do?

The API uses these status codes for access control:
  Status                              Meaning
  401 Unauthorized                  The request has no valid login
token, or the account is
unavailable.
403 Forbidden                     The user is authenticated but does
not have permission for the
requested action.
Public registration accepts only the CUSTOMER, RIDER, and BUSINESS
roles. The ADMIN role is intentionally excluded from public signup.
Admin accounts must be created through a controlled process.
Password security
Passwords are never stored as plain text.

The API hashes passwords with bcryptjs, using 12 salt rounds. During
login, the submitted password is compared with the stored hash using
bcrypt.compare().

A dummy hash is also checked when an email address is not found. This
helps make the login process more consistent and reduces the usefulness
of timing differences when guessing registered email addresses.

The registration validator limits passwords to 8--72 characters and
requires at least one letter and one number.
Token decision
SwiftDrop currently uses JWT bearer tokens for authentication.

After successful registration or login, the API signs a token containing
the user's role and uses the user's database ID as the token subject
(sub). The token is signed with JWT_SECRET, uses the HS256
algorithm, and expires according to JWT_EXPIRES_IN (currently
configured as 1d).

The client sends the token in the request header:
Authorization: Bearer <token>
The requireAuth middleware verifies the token and then looks up the
user in the database on every protected request. It checks that the
account still exists and is active, and uses the current database role
rather than trusting a role supplied by the client or relying only on
the role embedded in an older token.

This means account deactivation and role changes can take effect before
the token expires.
Environment variables
Add the following values to server/.env:
JWT_SECRET=your_generated_long_random_secret
JWT_EXPIRES_IN=1d
Use a long, randomly generated secret for local development and
production. Do not commit .env or expose the real secret. The
.env.example file should contain placeholders only.
API endpoints
The authentication routes are mounted under /api/v1/auth.
  Method            Endpoint                     Access            Purpose
  POST            /api/v1/auth/register      Public            Create an account
and return a user
object and token.

  POST            /api/v1/auth/login         Public            Verify
credentials and
return a user
object and token.

  GET             /api/v1/auth/me            Authenticated     Return the
currently
authenticated
user and their
profile.
GET             /api/v1/auth/admin-check   Admin only;       Verify that
temporary test    role-based
route             authorization
works.
The temporary admin-check endpoint is for development testing and
should be removed after real admin routes are introduced.
Registration fields
The registration validator accepts:
- name --- required, trimmed, 2--100 characters.
- email --- required, trimmed, lowercased, and validated.
- password --- required, 8--72 characters, with at least one letter
  and one number.
- role --- optional; defaults to CUSTOMER. Allowed values are
  CUSTOMER, RIDER, and BUSINESS.
- phone --- optional, 7--20 characters.
- businessName --- required when the role is BUSINESS.
Extra fields are removed by the Zod schema rather than being trusted.
Validation and error handling
The reusable validate() middleware checks request bodies against their
Zod schemas before the controller runs. Invalid input returns HTTP 422
with a list of field-level validation errors.

The centralized error handler provides consistent responses for:
- Intentionally raised application errors.
- Invalid JSON request bodies (400).
- Prisma unique-constraint conflicts (409).
- Unknown routes (404).
- Unexpected server errors (500).
Unexpected error details are logged on the server, while the API returns
a safe message to the client.
Testing checklist
The following cases should be tested in Postman:
  Test                                Expected result
  Register a new customer             201 Created, with user data and
token.

  Register again with the same email  409 Conflict.

  Attempt public registration with    422 Unprocessable Entity.
role: "ADMIN"                     

  Submit an invalid password          422 Unprocessable Entity, with
validation errors.

  Log in with an incorrect password   401 Unauthorized.

  Log in with correct credentials     200 OK, with user data and token.

  Request /auth/me without a token  401 Unauthorized.

  Request /auth/me with a valid     200 OK, with user data and
bearer token                        profile.

  Use a customer token on             403 Forbidden.
/auth/admin-check                 

  Register a business without         422 Unprocessable Entity.
businessName                      
Deactivate an account and call      401 Unauthorized.
/auth/me
Also inspect the test user's passwordHash in Prisma Studio. It should
be a bcrypt hash, not the original password. Registering two users with
the same password should produce different hashes because each password
hash uses a salt.

To test the database-backed role check, change a test user's role to
ADMIN in Prisma Studio and call the temporary admin-check route again
with the same token. The request should now pass because the middleware
reads the current role from the database.
Important implementation files
  File                                   Responsibility
  src/utils/AppError.js                Custom application error with an
HTTP status code.

  src/utils/token.js                   Signs and verifies JWTs.

  src/validators/auth.validators.js    Defines registration and login
validation rules.

  src/middleware/validate.js           Validates and sanitizes request
bodies.

  src/middleware/auth.js               Verifies bearer tokens and checks
user roles.

  src/middleware/errorHandler.js       Handles not-found and application
errors consistently.

  src/services/auth.service.js         Contains registration, login, and
current-user business logic.

  src/controllers/auth.controller.js   Handles HTTP requests and
responses.

  src/routes/auth.routes.js            Connects authentication endpoints
to middleware and controllers.
src/app.js                           Registers security middleware,
health checks, routes, and error
handlers.
Current limitations and future hardening
This is the current authentication foundation, not the final production
security layer.

Planned follow-up work:
1. Add login rate limiting to slow down password-guessing attempts
   before deployment.
2. Build the frontend token-handling flow. With the current
   bearer-token approach, logout on the client means deleting the
   stored token.
3. Consider short-lived access tokens and refresh tokens as a later
   hardening step.
4. Remove the temporary /admin-check route when real admin routes are
   available.
Day 11 summary
Day 11 added the first authentication layer to SwiftDrop: registration,
login, password hashing, JWT bearer tokens, request validation,
current-user lookup, and role-based route protection.

The key security decision is that a token proves the request has a valid
signed identity, but the database remains the source of truth for
whether the account is active and what role it currently has.