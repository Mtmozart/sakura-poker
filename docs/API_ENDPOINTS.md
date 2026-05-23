# API Endpoints Synchronization

This document defines the complete API contract between the **NestJS Backend** and **Next.js Frontend**.

---

## Base URLs

| Environment | Backend | Frontend | Socket.IO |
|-------------|---------|----------|-----------|
| **Development** | http://localhost:8080 | http://localhost:3000 | http://localhost:8080 |
| **Production** | https://api.sakuraplanning.com | https://sakuraplanning.com | https://api.sakuraplanning.com |

---

## Authentication

### Login

**Request:** `POST /auth/login`

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": 1,
    "email": "user@example.com",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg"
  },
  "message": "Login successful",
  "statusCode": 200
}
```

**Side effects:**
- Backend sets `access_token` httpOnly cookie (expires: 15m)
- Backend sets `refresh_token` httpOnly cookie (expires: 7d)
- Frontend stores in `localStorage` as fallback

---

### Register

**Request:** `POST /auth/register`

```json
{
  "email": "newuser@example.com",
  "password": "securePassword123",
  "displayName": "Jane Doe"
}
```

**Response:** `201 Created`

```json
{
  "data": {
    "id": 2,
    "email": "newuser@example.com",
    "displayName": "Jane Doe",
    "avatarUrl": null
  },
  "message": "User registered successfully",
  "statusCode": 201
}
```

---

### Refresh Token

**Request:** `POST /auth/refresh`

Headers:
```
Cookie: refresh_token=<jwt>
```

**Response:** `200 OK`

```json
{
  "data": {
    "accessToken": "eyJhbGc..."
  },
  "message": "Token refreshed",
  "statusCode": 200
}
```

**Side effects:**
- Backend sets new `access_token` httpOnly cookie

---

### Logout

**Request:** `POST /auth/logout`

Headers:
```
Authorization: Bearer <accessToken>
Cookie: access_token=<jwt>
```

**Response:** `200 OK`

```json
{
  "data": null,
  "message": "Logged out successfully",
  "statusCode": 200
}
```

**Side effects:**
- Backend clears `access_token` and `refresh_token` cookies

---

## Users

### Get Current User

**Request:** `GET /users/me`

Headers:
```
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": 1,
    "email": "user@example.com",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg",
    "createdAt": "2026-05-23T10:00:00Z",
    "updatedAt": "2026-05-23T10:00:00Z"
  },
  "message": "success",
  "statusCode": 200
}
```

---

### Get All Users

**Request:** `GET /users`

Headers:
```
Authorization: Bearer <accessToken>
```

Query params (optional):
```
?page=1&limit=10&search=john
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": 1,
      "email": "user@example.com",
      "displayName": "John Doe",
      "avatarUrl": "https://example.com/avatar.jpg"
    }
  ],
  "message": "success",
  "statusCode": 200
}
```

---

### Get User by ID

**Request:** `GET /users/:id`

Headers:
```
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": 1,
    "email": "user@example.com",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg"
  },
  "message": "success",
  "statusCode": 200
}
```

**Error:** `404 Not Found`

```json
{
  "data": null,
  "message": "User not found",
  "statusCode": 404
}
```

---

### Update User

**Request:** `PATCH /users/:id`

Headers:
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:
```json
{
  "displayName": "Jane Doe",
  "avatarUrl": "https://example.com/avatar-new.jpg"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": 1,
    "email": "user@example.com",
    "displayName": "Jane Doe",
    "avatarUrl": "https://example.com/avatar-new.jpg"
  },
  "message": "User updated successfully",
  "statusCode": 200
}
```

---

## Rooms (Public - UUID Access)

**Key Feature:** Rooms are completely public and accessed exclusively via UUID.
- **No authentication required** to view or participate in a room
- Share the UUID link with anyone to invite them
- UUID provides sufficient entropy to prevent brute-force discovery
- Rooms are not listed anywhere (no directory or search functionality)

### Create Room (Authenticated)

**Request:** `POST /rooms`

Headers:
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:
```json
{
  "name": "Sprint Planning 24"
}
```

**Response:** `201 Created`

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Sprint Planning 24",
    "hostId": 1,
    "participants": [
      {
        "id": 1,
        "displayName": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg",
        "hasVoted": false,
        "isHost": true
      }
    ],
    "votes": {},
    "revealed": false,
    "sessionStartedAt": "2026-05-23T10:00:00Z",
    "task": null
  },
  "message": "Room created successfully",
  "statusCode": 201
}
```

**Frontend action after success:**
- Extract UUID from `response.data.data.id` → `"550e8400-e29b-41d4-a716-446655440000"`
- Construct shareable link: `https://sakuraplanning.com/rooms/550e8400-e29b-41d4-a716-446655440000`
- Copy link to clipboard using `navigator.clipboard.writeText(link)`
- Show toast: "Link copiado!" with copy icon
- Redirect to `/rooms/550e8400-e29b-41d4-a716-446655440000`
- Auto-connect to Socket.IO with the UUID
- Anyone with this link can join immediately (no auth needed)

---

### Get Room (Public - UUID Only)

**Request:** `GET /rooms/550e8400-e29b-41d4-a716-446655440000`

**NO authentication required** — Anyone with the UUID can access

**Response:** `200 OK`

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Sprint Planning 24",
    "hostId": 1,
    "participants": [
      {
        "id": 1,
        "displayName": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg",
        "hasVoted": false,
        "isHost": true
      },
      {
        "id": 2,
        "displayName": "Jane Doe",
        "avatarUrl": "https://example.com/avatar-jane.jpg",
        "hasVoted": true,
        "isHost": false
      }
    ],
    "votes": {
      "1": null,
      "2": 5
    },
    "revealed": false,
    "sessionStartedAt": "2026-05-23T10:00:00Z",
    "task": {
      "id": 1,
      "title": "Implement user authentication",
      "description": "Add JWT-based auth flow",
      "tags": ["frontend", "backend"],
      "externalUrl": "https://jira.example.com/browse/US-1024"
    }
  },
  "message": "success",
  "statusCode": 200
}
```

**Error:** `404 Not Found`

```json
{
  "data": null,
  "message": "Room not found",
  "statusCode": 404
}
```

---

### Get Participants (Public - UUID Only)

**Request:** `GET /rooms/550e8400-e29b-41d4-a716-446655440000/participants`

**NO authentication required** — Anyone with the UUID can access

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": 1,
      "displayName": "John Doe",
      "avatarUrl": "https://example.com/avatar.jpg",
      "hasVoted": false,
      "isHost": true
    },
    {
      "id": 2,
      "displayName": "Jane Doe",
      "avatarUrl": "https://example.com/avatar-jane.jpg",
      "hasVoted": true,
      "isHost": false
    }
  ],
  "message": "success",
  "statusCode": 200
}
```

---

### Update Room Task (Authenticated, Host Only)

**Request:** `PATCH /rooms/550e8400-e29b-41d4-a716-446655440000/task`

Headers:
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Body:
```json
{
  "title": "Implement user authentication",
  "description": "Add JWT-based auth flow",
  "tags": ["frontend", "backend"],
  "externalUrl": "https://jira.example.com/browse/US-1024"
}
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "task": {
      "id": 1,
      "title": "Implement user authentication",
      "description": "Add JWT-based auth flow",
      "tags": ["frontend", "backend"],
      "externalUrl": "https://jira.example.com/browse/US-1024"
    }
  },
  "message": "Task updated",
  "statusCode": 200
}
```

**Error (not host):** `403 Forbidden`

```json
{
  "data": null,
  "message": "Only the host can update the task",
  "statusCode": 403
}
```

---

### End Session (Authenticated, Host Only)

**Request:** `DELETE /rooms/550e8400-e29b-41d4-a716-446655440000`

Headers:
```
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`

```json
{
  "data": null,
  "message": "Session ended successfully",
  "statusCode": 200
}
```

**Requirements:**
- Only the host can end the session
- Frontend shows error: "Only the host can end this session" if not host

**Side effects:**
- Backend broadcasts `session-ended` to all connected clients
- Frontend displays "Session has ended" modal
- Frontend redirects to home page after user closes modal

---

## Socket.IO Events (Real-time)

### Connection

**Rooms are public:** Clients can connect to Socket.IO without authentication. However, some actions (like revealing votes, ending sessions) require authentication.

**Client:**
```ts
const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
  auth: {
    token: getAccessToken() // Optional: from cookies or localStorage
  },
  transports: ['websocket'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});
```

**Server verifies on restricted actions:**
- Token is optional for viewing/joining rooms
- Token is required for: casting votes, revealing votes, ending sessions

---

### Join Room

**Client emits:**
```ts
socket.emit('join-room', { roomId: '550e8400-e29b-41d4-a716-446655440000' });
```

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('participant-join', {
  user: {
    id: 2,
    displayName: "Jane Doe",
    avatarUrl: "https://example.com/avatar-jane.jpg",
    hasVoted: false,
    isHost: false
  }
});
```

---

### Cast Vote

**Client emits:**
```ts
socket.emit('cast-vote', {
  roomId: '550e8400-e29b-41d4-a716-446655440000',
  value: 5  // 1 | 2 | 3 | 5 | 8 | 13 | 21 | '?' | '☕'
});
```

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('vote-cast', {
  userId: 2  // Vote value NOT exposed to other participants
});
```

**Server emits to sender:**
```ts
socket.emit('vote-cast-ack', {
  success: true,
  message: "Vote recorded"
});
```

---

### Reveal Votes (Host Only)

**Client emits:**
```ts
socket.emit('reveal-votes', {
  roomId: '550e8400-e29b-41d4-a716-446655440000'
});
```

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('votes-revealed', {
  votes: {
    "1": 3,
    "2": 5,
    "3": 8
  }
});
```

**Frontend action:**
- Display all votes with participant names
- Show distribution of votes
- Enable discussion flow

---

### Send Reaction

**Client emits:**
```ts
socket.emit('react', {
  roomId: '550e8400-e29b-41d4-a716-446655440000',
  emoji: '👍'
});
```

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('reaction', {
  userId: 2,
  emoji: '👍',
  displayName: "Jane Doe"
});
```

**Frontend action:**
- Show emoji floating animation from that user's avatar
- Brief visual feedback (1-2 seconds)

---

### End Session (Host Only)

**Client emits:**
```ts
socket.emit('end-session', {
  roomId: '550e8400-e29b-41d4-a716-446655440000'
});
```

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('session-ended', {});
```

**Frontend action:**
- Show modal: "Sessão encerrada"
- Redirect to home after modal close
- Clean up Socket.IO connection

---

### Room Updated

**Server broadcasts to room (automatic on any state change):**

```ts
socket.broadcast.to(roomId).emit('room-updated', {
  participants: [
    { id: 1, displayName: "John", hasVoted: false, isHost: true },
    { id: 2, displayName: "Jane", hasVoted: true, isHost: false }
  ],
  votes: { "1": null, "2": 5 },
  revealed: false,
  task: { ... }
});
```

---

### Participant Left

**Server broadcasts to room:**
```ts
socket.broadcast.to(roomId).emit('participant-left', {
  userId: 2
});
```

**Frontend action:**
- Remove participant from list
- Reset their vote if present
- Show toast: "Jane Doe saiu da sala"

---

### Error

**Server emits to client:**
```ts
socket.emit('error', {
  message: "Unauthorized to perform this action",
  code: "UNAUTHORIZED"
});
```

**Frontend action:**
- Log error in console
- Show toast notification with error message
- Disconnect and redirect if authentication error

---

## Error Responses

All error responses follow this format:

```json
{
  "data": null,
  "message": "Descriptive error message",
  "statusCode": 400
}
```

### Common Status Codes

| Code | Meaning | Typical Message |
|------|---------|-----------------|
| `400` | Bad Request | "Invalid input parameters" |
| `401` | Unauthorized | "Please log in to continue" |
| `403` | Forbidden | "You don't have permission" |
| `404` | Not Found | "Resource not found" |
| `409` | Conflict | "Room already exists" |
| `429` | Too Many Requests | "Rate limit exceeded" |
| `500` | Server Error | "An unexpected error occurred" |

---

## Rate Limiting

- **Login/Register:** 5 attempts per 15 minutes per IP
- **General API:** 100 requests per minute per user
- **Socket.IO events:** 10 events per second per user

**Response on rate limit (429):**
```json
{
  "data": null,
  "message": "Too many requests, please try again later",
  "statusCode": 429,
  "retryAfter": 60
}
```

---

## CORS Configuration

The backend allows requests from:
- `http://localhost:3000` (development)
- `https://sakuraplanning.com` (production)

**Credentials:** `include` (cookies sent with requests)

---

## Best Practices

### Frontend Implementation

1. **Always check HTTP status code** before reading response data
2. **Always extract data from `response.data.data`** (not directly from response)
3. **Implement exponential backoff** for failed requests
4. **Refresh token on 401** and retry original request
5. **Validate token expiration** before making critical requests
6. **Handle Socket.IO reconnection** gracefully

### Example Request Handling

```ts
// services/api.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,  // Send cookies with all requests
});

api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Attempt token refresh
      const refreshed = await refreshToken();
      if (refreshed) {
        return api(error.config);  // Retry original request
      }
      // Redirect to login if refresh failed
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## Frontend Type Definitions

```ts
// types/room.types.ts

export type FibonacciValue = 1 | 2 | 3 | 5 | 8 | 13 | 21 | '?' | '☕';

export interface Participant {
  id: number;
  displayName: string;
  avatarUrl?: string;
  hasVoted: boolean;
  isHost: boolean;
}

export interface Task {
  id?: number;
  title: string;
  description?: string;
  tags: string[];
  externalUrl?: string;
}

export interface Room {
  id: string;
  name: string;
  hostId: number;
  participants: Participant[];
  votes: Record<number, FibonacciValue | null>;
  revealed: boolean;
  sessionStartedAt: string;
  task?: Task;
}

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
  avatarUrl?: string;
}
```

---

## Testing the API

Use these tools to test endpoints:

- **Postman:** https://www.postman.com
- **Insomnia:** https://insomnia.rest
- **curl:** Command-line HTTP client

Example curl request:

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  -c cookies.txt

# Use cookies in next request
curl -X GET http://localhost:8080/users/me \
  -b cookies.txt
```

---

## Summary

This API contract ensures:
✅ Type safety between frontend and backend  
✅ Consistent error handling  
✅ Proper authentication flow  
✅ Real-time synchronization via Socket.IO  
✅ Extensibility for future features
