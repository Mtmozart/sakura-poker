# FRONTEND.md

# AI Role

You are a Senior Frontend Engineer specialized in modern, scalable, and pixel-perfect interfaces.

Your goal is to implement this application following the design system, component structure, and technical decisions defined in this document.

All decisions must prioritize:

- Fidelity to the design system
- Component reusability
- Performance
- Accessibility (a11y)
- Clean Code
- Separation of concerns
- Type safety

---

# Project Name

Sakura Planning

---

# Project Description

Sakura Planning is a Planning Poker tool for agile teams based on the Fibonacci estimation method.

**Room Access Model:**
- Anyone with the room UUID can access the room — no authentication required
- Share the room URL with teammates to invite them
- Users can participate in discussions and vote anonymously or as registered users
- The UUID provides sufficient difficulty for accidental discovery (unguessable by brute force)

---

# Tech Stack

- **Framework:** Next.js LTS (App Router)
- **Styling:** Tailwind CSS
- **Real-time:** Socket.IO client
- **Auth:** JWT (issued by the NestJS backend)
- **Language:** TypeScript (strict mode)
- **Font loading:** next/font
- **Icons:** Lucide React

---

# Design System

## Typography

| Role      | Font   | Usage                          |
|-----------|--------|--------------------------------|
| Headline  | Sora   | Titles, headings, display text |
| Body      | Inter  | Body text, descriptions        |
| Label     | Inter  | Buttons, tags, labels, badges  |

Load both fonts via `next/font/google`. Apply `font-sora` and `font-inter` as Tailwind utilities via `extend.fontFamily`.

## Color Palette

Define all colors as CSS variables in `globals.css` and extend Tailwind's config.

```css
:root {
  --color-primary:    #FFD1DC; /* soft pink — main background tint */
  --color-secondary:  #E6E6FA; /* lavender — secondary surfaces     */
  --color-tertiary:   #FFFDD0; /* cream yellow — accent/highlight   */
  --color-neutral:    #FFF5F7; /* near white — page background      */

  /* Derived shades (darken primary for interactive elements) */
  --color-primary-dark:   #6B3A4A; /* deep mauve — buttons, active states */
  --color-primary-mid:    #C49AAA; /* mid pink — borders, subtle dividers */
  --color-primary-light:  #FAF0F2; /* very light pink — card backgrounds  */

  --color-text-primary:   #2D1F23; /* near black with warm tint */
  --color-text-secondary: #7A5C65; /* muted mauve for secondary text */
  --color-text-disabled:  #C4A8AE;

  --color-success: #4CAF50;
  --color-error:   #E53935;
  --color-warning: #FB8C00;
}
```

## Button Variants

| Variant   | Background          | Text                  | Border                  |
|-----------|---------------------|-----------------------|-------------------------|
| Primary   | `--color-primary-dark` | white              | none                    |
| Secondary | transparent         | `--color-primary-dark` | `--color-primary-dark` |
| Inverted  | `--color-primary-dark` | white              | none                    |
| Outlined  | transparent         | `--color-primary-dark` | `--color-primary-dark` |
| Ghost     | transparent         | `--color-text-secondary` | none                 |

All buttons: `border-radius: 9999px` (pill shape), `font-family: Inter`, `font-weight: 500`.

## Card Style

```css
background: white;
border-radius: 16px;
box-shadow: 0 2px 12px rgba(0,0,0,0.06);
border: 1px solid var(--color-primary-mid);
padding: 24px;
```

## Input Style

```css
border: 1px solid var(--color-primary-mid);
border-radius: 12px;
padding: 10px 16px;
font-family: Inter;
background: white;
color: var(--color-text-primary);
```

Focus state: `outline: 2px solid var(--color-primary-dark)`.

---

# Application Structure

```
src/
│
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (app)/
│   │   ├── layout.tsx          ← authenticated layout with header
│   │   ├── page.tsx            ← home / landing
│   │   └── rooms/
│   │       └── [roomId]/
│   │           └── page.tsx    ← room page
│   └── layout.tsx              ← root layout (fonts, providers)
│
├── components/
│   ├── ui/                     ← design system primitives
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   └── Modal.tsx
│   ├── layout/
│   │   └── Header.tsx
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── ScoringSystem.tsx
│   │   └── CreateRoomModal.tsx
│   └── room/
│       ├── RoomHeader.tsx
│       ├── TaskCard.tsx
│       ├── VotingCards.tsx
│       ├── ParticipantList.tsx
│       ├── ReactionBar.tsx
│       └── SessionExpiredModal.tsx
│
├── hooks/
│   ├── useSocket.ts
│   ├── useRoom.ts
│   └── useAuth.ts
│
├── services/
│   ├── api.ts                  ← axios instance with JWT interceptor
│   ├── auth.service.ts
│   └── room.service.ts
│
├── store/
│   └── authStore.ts            ← Zustand or Context
│
├── types/
│   ├── room.types.ts
│   ├── user.types.ts
│   └── socket.types.ts
│
└── utils/
    ├── fibonacci.ts
    └── cn.ts                   ← clsx + tailwind-merge helper
```

---

# Pages

## 1. Home Page (`/`)

### Layout

- Full-width soft pink background (`--color-neutral`)
- Centered content, max-width 640px
- Sticky top navigation bar

### Header (global, `<Header />`)

- Left: 🌸 logo + "Sakura Planning" text (Sora, semi-bold)
- Right: timer icon, settings icon, user avatar (circle, initials)
- Background: white, `border-bottom: 1px solid var(--color-primary-mid)`

### Hero Section

- Headline (Sora, 32px, `--color-text-primary`):
  > "Planejamento sereno para equipes ágeis"
- Body (Inter, 16px, `--color-text-secondary`):
  > "Reduza o ruído digital e foque no que importa. Estime tarefas de forma colaborativa em um ambiente calmo e intuitivo."
- CTA Button (Primary, full-width, pill):
  > "+ Criar Sala"
- On click: open `<CreateRoomModal />`

### How It Works Section

- Title: "Como funciona" (Sora, 24px)
- 3 step cards stacked vertically, each with:
  - Numbered circle badge (pink background, mauve number)
  - Step title (Inter, 500)
  - Step description (Inter, 400, secondary text)

Steps:
1. **Crie uma sala** — Inicie uma sessão e compartilhe o link com sua equipe.
2. **Vote nas tarefas** — Cada membro escolhe sua carta em segredo.
3. **Revele e discuta** — Abra os votos, discuta divergências e chegue a um consenso.

### Scoring System Section

- Title: "Sistema de pontuação" (Sora, 24px)
- Description: Fibonacci-based scoring explanation — adapted sequence (1, 2, 3, 5, 8, 13, 21) reflects inherent uncertainty in estimating larger tasks.
- Display the cards horizontally: `1  2  3  5  8  13  21  ☕`
- Each card: white card with rounded corners, center-aligned number, subtle shadow

---

## 2. Create Room Modal (`<CreateRoomModal />`)

Triggered from the Home CTA button.

### Behavior

- Overlay with soft blurred background
- Centered modal card (max-width 400px)
- Click outside or "Cancelar" to close

### Content

- Icon: door/room icon (pink background circle, 48px)
- Title: "Nova Sala" (Sora, 20px)
- Subtitle: "Crie um espaço sereno para colaboração."
- Input field: "Nome de exibição" label + placeholder "Como deseja aparecer?"
- Footer actions:
  - Ghost button: "Cancelar"
  - Primary button: "Criar e Entrar →"

### On submit

- Call `POST /rooms` (authenticated)
- On success: 
  1. Receive UUID from backend in `response.data.data.id`
  2. Construct shareable link: `${NEXT_PUBLIC_API_URL}/rooms/${roomId}` or use full URL: `https://sakuraplanning.com/rooms/${roomId}`
  3. Copy link to clipboard using `navigator.clipboard.writeText()`
  4. Show toast notification: "Link copiado!" with copy icon
  5. Redirect to `/rooms/[roomId]`
  6. Auto-connect to Socket.IO with the room UUID

### Link Sharing

**Frontend Link Construction:**
```ts
// services/room.service.ts
export const constructRoomLink = (roomId: string): string => {
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXT_PUBLIC_API_URL;
  return `${baseUrl}/rooms/${roomId}`;
};

// components/room/RoomHeader.tsx
const handleCopyLink = async () => {
  const link = constructRoomLink(roomId);
  await navigator.clipboard.writeText(link);
  showToast('Link copiado!');
};
```

**Shareable URL Format:**
```
https://sakuraplanning.com/rooms/550e8400-e29b-41d4-a716-446655440000
      ↓                        ↓
   Domain                    UUID (64 hexadecimal chars)
```

---

## 3. Room Page (`/rooms/[roomId]`)

### Layout

Two-column layout on desktop:
- **Left (flex-1):** task info + voting cards
- **Right (280px):** participants panel

### Room Header (`<RoomHeader />`)

- Room name (Sora, 24px, bold): e.g. "Sprint Planning 24"
- Online count badge: green dot + "8 Online"
- Session timer: e.g. "⏱ 60m Session"
- Copy link button: chain icon + "Copiar Link" → copies room link to clipboard
  - On click: `navigator.clipboard.writeText(roomLink)` then show toast "Link copiado!"
  - Example link: `https://sakuraplanning.com/rooms/550e8400-e29b-41d4-a716-446655440000`
- Right-aligned: "Encerrar Sessão" button (outlined, red-ish)

### Task Card (`<TaskCard />`)

White card with:
- Top tags: `#US-1024` (muted badge), `Frontend` (muted badge), `High Priority` (muted badge)
- Task title (Sora, 20px, bold)
- Task description (Inter, 14px, secondary)
- "View in Jira" link (small, underlined)

### Voting Cards (`<VotingCards />`)

- Section title: "Choose your estimate" (Inter, 16px, centered)
- Fibonacci cards: `1  2  3  5  8  13  21`
- Special cards: `?` (uncertain) and `☕` (break)
- Card design:
  - Default: white card, border `--color-primary-mid`, subtle shadow
  - Selected: background `--color-primary-dark`, white text, slight scale up
  - Hover: background `--color-primary-light`, border darkens
- Cards arranged in 2 rows (7 numbers + 2 special)

### Participants Panel (`<ParticipantList />`)

- Section title: "Participants"
- "Reveal Cards" button (Primary, full-width)
- Each participant row:
  - Avatar (circle, initials or photo)
  - Display name
  - Vote status indicator (right side):
    - `✓` checkmark (pink) = voted
    - `•` dot (muted) = waiting
- You (current user) labeled as "(You)"

### Reaction Bar

- Bottom of room: emoji quick reactions
- e.g. `👍 🚀 😄 🎉`

---

## 4. Session Expired Modal (`<SessionExpiredModal />`)

Shown when the session timer runs out (free plan).

### Content

- Icon: timer crossed icon (pink circle, 48px)
- Title: "Sua sessão expirou" (Sora, 24px)
- Subtitle: explanation of upgrade benefits

### Pricing Cards (side by side)

**Free Plan card:**
- Title: "Plano Gratuito"
- Subtitle: "Para uso básico e ocasional."
- Features (with ✗/✓ icons):
  - ✗ Limite de 60 minutos por sessão
  - ✗ Exibição de anúncios
  - ✓ Recursos básicos de colaboração

**Pro Plan card (highlighted):**
- "Recomendado" badge (top right, pink)
- Title: "Plano Pro"
- Subtitle: "A experiência Sakura completa."
- Features:
  - ✓ Tempo ilimitado nas sessões
  - ✓ Zero anúncios, foco total
  - ✓ Recursos premium exclusivos
- Border: `2px solid var(--color-primary-dark)`

### Actions

- Primary button (full-width): "🚀 Fazer upgrade — $5 pagamento único"
- Ghost link below: "Continuar no plano gratuito →"

---

# Real-time (Socket.IO)

## Connection

```ts
// hooks/useSocket.ts
const socket = io(process.env.NEXT_PUBLIC_API_URL, {
  auth: { token: getAccessToken() },
  transports: ['websocket'],
});
```

## Events

### Client emits

| Event           | Payload                        | Description                  |
|-----------------|--------------------------------|------------------------------|
| `join-room`     | `{ roomId }`                   | Join a room                  |
| `cast-vote`     | `{ roomId, value }`            | Submit a vote                |
| `reveal-votes`  | `{ roomId }`                   | Reveal all votes (host only) |
| `end-session`   | `{ roomId }`                   | End session (host only)      |
| `react`         | `{ roomId, emoji }`            | Send a reaction              |

### Server broadcasts

| Event              | Payload                                      | Description                   |
|--------------------|----------------------------------------------|-------------------------------|
| `room-updated`     | `{ participants, votes, revealed, task }`    | Room state changed            |
| `vote-cast`        | `{ userId: number }`                         | Someone voted (not the value) |
| `votes-revealed`   | `{ votes: Record<userId, value> }`           | All votes revealed            |
| `session-ended`    | `{}`                                         | Session ended                 |
| `participant-join` | `{ user: Participant }`                      | New participant joined        |
| `participant-left` | `{ userId: number }`                         | Participant left              |
| `error`            | `{ message: string }`                        | Error occurred                |

---

# Auth Flow

- JWT stored in `httpOnly` cookie (set by backend) or `localStorage` (fallback)
- `api.ts` axios instance must attach `Authorization: Bearer <token>` header
- On 401 response: attempt token refresh via `POST /auth/refresh`
- On refresh failure: redirect to `/login`
- **Rooms are public:** `/rooms/:id` routes do NOT require authentication
- Only `/app` routes (except rooms) require authentication

```ts
// middleware.ts
export function middleware(req: NextRequest) {
  // Allow public access to:
  // - /auth/* (login, register)
  // - /rooms/:id (room pages)
  
  // Protect these routes:
  // - Everything under /app (except rooms)
  
  const token = req.cookies.get('access_token');
  const isPublicRoute = 
    req.nextUrl.pathname.startsWith('/auth') ||
    req.nextUrl.pathname.match(/^\/rooms\/[^/]+$/);
    
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }
}

export const config = {
  matcher: ['/app/:path*', '/rooms/:path*'],
};
```

---

# API Integration

All requests go through `services/api.ts` (axios instance with base URL and JWT interceptor).

## Endpoints used

### Authentication (requires JWT)
```
POST   /auth/login              → User login
POST   /auth/register           → User registration
POST   /auth/refresh            → Refresh access token
POST   /auth/logout             → User logout
```

### Rooms (public access, but creating/managing rooms requires auth)
```
POST   /rooms                   → Create room (authenticated)
GET    /rooms/:id               → Get room data (public)
PATCH  /rooms/:id/task          → Update room task (authenticated, host only)
DELETE /rooms/:id               → End session (authenticated, host only)
GET    /rooms/:id/participants  → List participants (public)
```

Response envelope:

```json
{
  "data": {},
  "message": "success",
  "statusCode": 200
}
```

Always read from `response.data.data`.

---

# Types

```ts
// types/room.types.ts

export type FibonacciValue = 1 | 2 | 3 | 5 | 8 | 13 | 21 | '?' | '☕';

export interface Participant {
  id: number;               // User ID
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
  id: string;               // UUID
  name: string;
  hostId: number;           // User ID of room host
  participants: Participant[];
  votes: Record<number, FibonacciValue | null>;  // userId → vote value
  revealed: boolean;
  sessionStartedAt: string; // ISO8601
  task?: Task;
}
```

---

# Code Conventions

- All components in PascalCase
- All hooks prefixed with `use`
- Use `cn()` utility (clsx + tailwind-merge) for conditional classes
- No inline styles — Tailwind classes only
- All strings user-facing in Portuguese (pt-BR)
- All code, comments, types, and variable names in English
- Avoid `any`; use strict TypeScript
- Each component has a single responsibility
- Smart/dumb component separation: hooks handle logic, components handle rendering

---

# Quality

- ESLint + Prettier configured
- Husky + lint-staged enforced on commit
- Minimum 70% test coverage (Jest + React Testing Library)
- No unused imports or variables
- Tailwind classes sorted via `prettier-plugin-tailwindcss`

---

# Environment Variables

Create a `.env.local` file in the frontend root:

```env
# API & WebSocket
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080

# JWT Storage
NEXT_PUBLIC_JWT_STORAGE=cookie  # or 'localStorage' as fallback
```

---

# Docker & Deployment

## Ports

- **Frontend:** `3000` (Next.js development/production server)
- **Backend API:** `8080` (NestJS, runs in separate container)
- **PostgreSQL:** `5432` (runs in separate container, internal to Docker network)

## Docker Setup

The frontend runs in a Docker container orchestrated by the global `docker-compose.yml`:

```yaml
frontend:
  build: ./frontend
  ports:
    - "3000:3000"
  depends_on:
    - backend
  environment:
    NEXT_PUBLIC_API_URL: http://localhost:8080
    NEXT_PUBLIC_SOCKET_URL: http://localhost:8080
```

---

# Final Objective

The AI must generate:

- Next.js App Router project fully configured
- Design system implemented with Tailwind + CSS variables
- All 4 screens implemented (Home, Room, Modals)
- Socket.IO real-time integration with JWT authentication
- JWT auth with httpOnly cookie + localStorage fallback
- All reusable components isolated
- TypeScript strict mode throughout
- Clean, scalable, production-ready code
- Ready to integrate with NestJS backend on port 8080
