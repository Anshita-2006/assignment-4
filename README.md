# Assignment 4 — Secure Connect and Communication Platform

**Course:** Web Dev III  
**Unit:** 4  
**Project:** Secure Connect and Communication Platform

## 1. Aim
Build a secure backend application that supports signup, login, JWT authentication, protected resources, personal notes, role-based access control and real-time chat.

## 2. Technologies
- Node.js — server-side runtime
- Express.js — routing and middleware
- bcrypt — password hashing
- jsonwebtoken (JWT) — stateless authentication
- dotenv — environment variables
- MongoDB — data persistence
- Socket.IO — real-time bidirectional communication
- Node.js EventEmitter — event-driven activity logs

No authentication boilerplate or starter kit is used. Authentication middleware and routes are written manually.

## 3. Requirements
- Node.js 18 or later
- MongoDB Community Server running locally, or a MongoDB connection URI
- VS Code
- Postman or Thunder Client (for API testing)

## 4. Setup in VS Code
1. Extract this ZIP and open the `ASS4_Secure_Connect` folder in VS Code.
2. Open Terminal → New Terminal.
3. Run `npm install`.
4. Copy `.env.example` to a new file named `.env`.
5. Put a long private value in `JWT_SECRET`. Keep `.env` private.
6. Ensure MongoDB is running. The default URI is `mongodb://127.0.0.1:27017`.
7. Run `npm start`.
8. The server starts at `http://localhost:5000`.

## 5. API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose | Token |
|---|---|---|---|
| GET | `/` | Check server | No |
| POST | `/api/auth/signup` | Register user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| POST | `/api/notes` | Create a note | Yes |
| GET | `/api/notes` | List own notes | Yes |
| GET | `/api/notes/:id` | Get one own note | Yes |
| PUT | `/api/notes/:id` | Update own note | Yes |
| DELETE | `/api/notes/:id` | Delete own note | Yes |
| GET | `/api/admin/users` | List users (admin only) | Admin JWT |

## 6. Test with Postman / Thunder Client

### A. Signup
POST `http://localhost:5000/api/auth/signup`

Body → JSON:
```json
{
  "username": "Victor",
  "email": "victor@example.com",
  "password": "123456"
}
```
Expected: `201 Created`, message `User registered successfully`.

### B. Login
POST `http://localhost:5000/api/auth/login`

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```
Expected: `200 OK`, a JWT token and user details. Copy the token.

### C. Access protected notes route without token
GET `http://localhost:5000/api/notes`

Expected: `401 Unauthorized` with:
```json
{ "message": "No token provided" }
```

### D. Create a note
POST `http://localhost:5000/api/notes`

Headers:
`Authorization: Bearer YOUR_JWT_TOKEN`
`Content-Type: application/json`

Body:
```json
{
  "title": "My First Note",
  "content": "This is my first note for Web Dev III."
}
```
Expected: `201 Created` and the saved note.

### E. Read, update and delete notes
- GET `/api/notes` — list your notes.
- PUT `/api/notes/NOTE_ID` with `{"title":"Updated title"}` — update.
- DELETE `/api/notes/NOTE_ID` — delete.

Use the same Authorization header for every notes request. Users can only access their own notes.

### F. Admin route / RBAC
GET `/api/admin/users` requires an authenticated user whose database `role` is `admin`. New signups receive the `user` role. To test the admin route locally, update one test user's `role` field to `admin` in the MongoDB `users` collection, then log in again to get a JWT containing the admin role.

## 7. Real-time chat (Socket.IO)
Connect a Socket.IO client to `http://localhost:5000` and pass the login token in the handshake authentication object:

```javascript
const socket = io("http://localhost:5000", {
  auth: { token: "YOUR_JWT_TOKEN" }
});

socket.on("connect", () => {
  socket.emit("joinRoom", "general");
  socket.emit("chatMessage", {
    room: "general",
    username: "Victor",
    message: "Hello everyone!"
  });
});

socket.on("joinedRoom", console.log);
socket.on("newMessage", console.log);
socket.on("chatError", console.error);
```

Install the Socket.IO client in a separate test page/project with `npm install socket.io-client`. The server itself uses the allowed Socket.IO package. The server requires a valid JWT before accepting a socket connection.

## 8. Event-driven features
`events/activity.js` uses Node.js EventEmitter. It logs user registration, note creation and chat message events. This separates activity handling from route logic.

## 9. Security features
1. Passwords are hashed with bcrypt (12 salt rounds); plain-text passwords are never stored.
2. JWTs are signed with a secret stored in `.env`.
3. Protected routes verify the bearer token.
4. Notes are filtered by the authenticated user's ID, preventing access to another user's notes.
5. Admin route uses role-based access control.
6. Input validation and generic login errors reduce common security risks.

## 10. Expected output
- Signup: `201 Created` — User registered successfully.
- Login: `200 OK` — Login successful and JWT returned.
- Notes without token: `401 Unauthorized` — No token provided.
- Notes with valid token: `200 OK` / `201 Created`.
- Admin endpoint as normal user: `403 Forbidden`.
- Socket.IO: authenticated client joins a room and receives `newMessage` events.
- Server console logs registration, note creation and chat activity.

## 11. Conclusion
The Secure Connect and Communication Platform demonstrates backend authentication, authorization, password security, protected CRUD operations, real-time communication and event-driven programming using Node.js. It meets the core functional goals of Lab 4.

## 12. Suggested screenshots for submission
Capture your own running results:
1. Signup request and `201 Created` response.
2. Login request showing returned token (do not share the token publicly).
3. GET `/api/notes` without token showing `401`.
4. Create/list note with a valid token.
5. Socket.IO chat messages and server console activity.
