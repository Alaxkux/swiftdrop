# Day 12: Admin seed, rate limiting, customer profile and pagination

## What I built today

### 1. Admin seed script
Public signup deliberately blocks the `ADMIN` role, so the first admin has to be created another way. A small seed script creates the admin account from values kept in `server/.env`, so the password never appears in the code or on GitHub. The password is hashed with bcryptjs before it is saved, exactly like a normal signup. Running the script twice is safe: if the admin email already exists, nothing new is created.

### 2. Rate limiting
Login now has a limit on how many attempts one client can make in a short time. This slows down password guessing. When someone goes over the limit, the API replies with `429 Too Many Requests` instead of checking the password again. Think of it as a bouncer who stops letting you try the door after too many wrong tries.

### 3. `/customers/me`
A logged-in customer can work with their own profile at `/api/v1/customers/me`. The user is taken from the login token, never from the request body, so a customer can only ever reach their own profile. The route is protected by `requireAuth` and a role check, so other roles get `403`, and no token gets `401`.

### 4. Pagination
The admin users list (`GET /api/v1/admin/users`) no longer returns every user at once. It accepts a `limit` (and a page or offset) in the query string, so the response stays small as the number of users grows. It is like reading a book one page at a time instead of carrying the whole shelf.

## Decisions I made
- The admin account is created by script, not through public signup.
- Secrets (admin email and password) live in `.env`, with placeholders only in `.env.example`.
- Identity always comes from the token, not from what the client sends.

## How I tested it (Postman)
- Logged in as admin and called the admin users list with different `limit` values.
- Logged in as a customer and called `/customers/me`.
- Checked that a wrong role returns `403` and a missing token returns `401`.

## Still to do
- Delete the temporary `admin-check` route once real admin routes exist.
- Refresh tokens and logout, to be added when the frontend is built.