Below is a **structured architecture and implementation plan** for your webhook storage + forwarding platform. I’ll treat it like an **internal architecture document** you could give to a team. It includes:

* System architecture
* Feature modules
* Folder structure
* Data model
* Auth flow
* CLI architecture
* Event pipeline
* Forwarding logic
* Streaming design
* Suggested additional features
* Implementation phases

---

# 1. High-Level System Overview

This application is essentially a **Webhook Capture + Replay Platform**.

Core capabilities:

1. **Receive webhooks**
2. **Store payloads**
3. **Display them in UI**
4. **Forward them to targets**
5. **Replay historical events**
6. **Stream events to CLI clients**

Similar conceptual tools:

* webhook.site
* ngrok inspect
* Hookdeck
* Svix debug tools

---

# 2. Core Architecture

### Stack

Frontend

* **Next.js (App Router)**
* Tailwind
* React Query
* tRPC Client

Backend

* **Hono (inside Next.js route handlers)**
* tRPC Server
* Better Auth
* Drizzle ORM
* PostgreSQL

Realtime / Streaming

* **Server Sent Events (SSE) via Hono**

CLI

* Node.js TypeScript
* Device OAuth flow (Better Auth)
* SSE stream

---

# 3. System Components

```
                    +----------------------+
                    |      Next.js UI      |
                    | React + tRPC Client  |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |       tRPC API       |
                    |  Hono + Next Route   |
                    +----------+-----------+
                               |
                               v
                       +---------------+
                       |   Services    |
                       | webhook svc   |
                       | forward svc   |
                       | target svc    |
                       +-------+-------+
                               |
                               v
                         +-----------+
                         | Postgres  |
                         |  Drizzle  |
                         +-----------+

Public webhook endpoint:

https://app.com/w/{projectId}/....

                    |
                    v
             Webhook Capture API
                    |
             Store payload
                    |
        +-----------+------------+
        |                        |
        v                        v
   Forward to targets       Stream to CLI
```

---

# 4. Project Structure

```
src
│
├── app
│   ├── (dashboard)
│   │   ├── projects
│   │   ├── organization
│   │   └── settings
│   │
│   ├── api
│   │   ├── trpc
│   │   ├── webhooks
│   │   └── device
│
├── features
│   ├── auth
│   ├── organization
│   ├── projects
│   ├── webhooks
│   ├── targets
│   ├── forwarding
│   ├── cli-devices
│   ├── favorites
│
├── lib
│   ├── config
│   │   ├── frontend.ts
│   │   ├── backend.ts
│   │   └── schema.ts
│   │
│   ├── db
│   │   ├── client.ts
│   │   ├── schema
│   │   └── migrations
│   │
│   ├── trpc
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── context.ts
│   │
│   ├── auth
│   │   └── better-auth.ts
│   │
│   ├── events
│   │   ├── event-bus.ts
│   │   └── stream.ts
│
└── cli
    ├── commands
    ├── auth
    ├── stream
    └── config
```

---

# 5. Environment Configuration

### `src/lib/config/schema.ts`

```ts
import { z } from "zod"

export const envSchema = z.object({
  DATABASE_URL: z.string(),
  GITHUB_CLIENT_ID: z.string(),
  GITHUB_CLIENT_SECRET: z.string(),
  BETTER_AUTH_SECRET: z.string(),
  APP_URL: z.string(),
})
```

---

### `src/lib/config/backend.ts`

```ts
export const env = envSchema.parse(process.env)
```

---

# 6. Database Design

## users

```
users
- id
- githubId
- email
- name
- avatar
```

---

## organizations

Using **Better Auth Organizations**

```
organizations
- id
- name
- createdBy
```

---

## organization_members

```
organization_members
- id
- organizationId
- userId
- role
```

---

## projects

```
projects
- id
- organizationId
- name
- publicId (UUID)
- createdAt
```

public webhook URL

```
/w/{publicId}
```

---

## webhooks

```
webhooks
- id
- projectId
- timestamp
- path
- payload (jsonb)
- headers (jsonb)
- favorite
```

---

## targets

```
targets
- id
- projectId
- type
- url
- createdAt
```

types:

```
http
cli-device
```

---

## cli_devices

```
cli_devices
- id
- userId
- hostname
- deviceId
- lastSeen
```

---

## webhook_deliveries

Track forwarding.

```
webhook_deliveries
- id
- webhookId
- targetId
- status
- responseStatus
- responseBody
- createdAt
```

---

# 7. Feature Modules

---

# Auth Feature

`src/features/auth`

Responsibilities:

* GitHub OAuth
* Device flow for CLI
* Session management

Flows:

### Web login

```
User
 -> GitHub OAuth
 -> Better Auth
 -> session
```

### CLI login

```
CLI start
 -> device code request
 -> open browser
 -> authorize
 -> CLI gets token
```

---

# Organization Feature

`src/features/organization`

Functions:

* create organization
* invite users
* manage members

Default:

```
user registers
-> organization auto created
```

---

# Projects Feature

`src/features/projects`

Responsibilities:

* create project
* generate webhook endpoint
* manage project settings

Webhook URL:

```
https://app.com/w/{projectId}
https://app.com/w/{projectId}/{path}
```

---

# Webhooks Feature

`src/features/webhooks`

Responsibilities:

* receive webhook
* store payload
* query history
* mark favorite

API

```
GET /projects/:id/webhooks
POST /projects/:id/webhooks/:id/favorite
```

---

# Targets Feature

`src/features/targets`

Responsibilities:

* create target
* delete target
* list targets

Example:

```
POST /targets
{
 url: "http://localhost:3000/webhook"
}
```

---

# Forwarding Feature

`src/features/forwarding`

Responsibilities:

* forward webhook
* retry
* log delivery

Flow

```
Webhook received
 -> saved
 -> push to forwarding queue
 -> deliver to targets
```

---

# CLI Devices Feature

`src/features/cli-devices`

Responsibilities:

* register CLI device
* stream events
* forward to local port

Device metadata:

```
hostname
deviceId
platform
```

---

# Favorites Feature

`src/features/favorites`

Responsibilities:

* mark webhook favorite
* filter favorites

---

# 8. Webhook Ingestion

Endpoint:

```
POST /w/:projectId/*
```

Handler:

```
1 receive request
2 parse body
3 store payload
4 trigger forwarding
5 publish event to stream
```

Example record:

```
{
 timestamp
 path
 payload
 headers
}
```

---

# 9. Event Streaming

Use **Server Sent Events**

Advantages:

* simple
* CLI friendly
* lightweight

Endpoint

```
/events/stream?projectId=
```

Flow

```
Webhook received
 -> event bus
 -> SSE broadcast
 -> CLI receives
```

---

# 10. CLI Architecture

CLI command:

```
npx webhook-dev
```

Structure:

```
cli
 ├ commands
 │  ├ login
 │  ├ listen
 │  └ replay
 │
 ├ stream
 │  └ sse-client
```

---

# CLI Login

```
cli login
```

Flow

```
CLI requests device code
User opens browser
User authorizes
CLI receives token
Token stored in:

~/.webhook-dev/config.json
```

---

# CLI Listen

```
webhook listen --port 3001
```

Flow

```
connect SSE
receive webhook event
forward to localhost:3001
```

Example forward:

```
POST http://localhost:3001
```

---

# CLI Replay

Replay historical events.

```
webhook replay <eventId>
```

Flow

```
fetch event
forward to local target
```

---

# 11. Forwarding Engine

When webhook arrives:

```
webhook received
 -> store DB
 -> load project targets
 -> async forward
```

Pseudo:

```
for target in targets:
   send HTTP request
   record delivery
```

---

# 12. Additional Features (Recommended)

These will massively improve product quality.

---

## Payload Viewer

UI with:

* JSON viewer
* headers
* raw body

---

## Search

Search by:

* payload text
* path
* date range

---

## Rate Limiting

Prevent abuse of webhook endpoint.

---

## Payload Size Limits

Example:

```
5MB
```

---

## Replay All

Replay all events to target.

---

## Pause Forwarding

Disable targets temporarily.

---

## Webhook Filters

Forward only if:

```
path == /stripe
```

---

## Webhook Signing

Add signature header.

---

# 13. Security

Critical parts.

---

### Public endpoint protection

Possible measures:

* project secret
* optional HMAC validation
* rate limiting

---

### Authorization

Always check:

```
user -> org -> project
```

---

### CLI auth

Use:

```
short-lived access token
refresh token
```

---

# 14. Implementation Phases

---

# Phase 1 — Foundation

Setup:

* Next.js
* Hono
* tRPC
* Drizzle
* Better Auth

Deliverables:

* user login
* org creation
* project creation

---

# Phase 2 — Webhook Capture

Implement:

* webhook endpoint
* DB storage
* webhook list UI

---

# Phase 3 — Targets + Forwarding

Implement:

* target creation
* forward logic
* delivery logs

---

# Phase 4 — CLI

Implement:

* device auth
* SSE streaming
* local forwarding

---

# Phase 5 — Replay

Implement:

* replay endpoint
* CLI replay command

---

# Phase 6 — UX Improvements

Add:

* favorites
* filters
* search
* payload viewer

---

# 15. Performance Considerations

If scaling:

Use queue:

```
Webhook -> Redis Queue -> Workers
```

Workers handle forwarding.

---

# 16. Observability

Add:

* logs
* metrics
* delivery failures
* CLI connection status

---

# 17. Example Request Flow

Webhook arrives:

```
Stripe -> POST /w/abc123/payment
```

System:

```
1 capture payload
2 store DB
3 stream to CLI
4 forward to targets
5 show in UI
```

---

If you'd like, I can also provide the **next step**, which would be a **complete repository skeleton (files + code stubs)** for this architecture so a team could start implementing immediately.

