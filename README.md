# InStadium Web Platform

InStadium Web is the browser-first experience of the InStadium ecosystem, built for discovery of Indian sports venues, athlete storytelling, and editorial content with integrated operational tools.

This README is intentionally architecture-first and flow-first. It provides complete high-level documentation with professional system views, while reserving focused space for deeper technical references to be added later.

## 1) Product Scope

### What this web app does

- Showcases stadiums, sports, and player narratives through public pages
- Supports QR-based stadium entry paths and deep-linked experiences
- Offers discovery, QR, and assistant workflows for content-rich experiences
- Exposes server routes for data retrieval, chat, and visitor inquiries

### Primary user groups

- Fans and visitors exploring venues and sports
- Content and editorial contributors

## 2) System Context Diagram

This context diagram shows InStadium Web as part of a larger digital ecosystem.
It highlights external users, backend services, and infrastructure dependencies.
Use this as the first architecture view before drilling into components.

```mermaid
flowchart TB
      users[Public Users]
      web[InStadium Web\nNext.js App Router]
      api[App Route APIs]
      db[(Neon Postgres)]
      prisma[Prisma ORM]
      cloud[Cloudinary Media]
      ai[Sarvam AI Chat Service]

      users --> web
      web --> api
      api --> prisma
      prisma --> db
      api --> cloud
      api --> ai
```

## 3) Container Architecture

This container view separates UI rendering, route handlers, and data/integration layers.
It clarifies responsibility boundaries for front-end, application API, and persistence.
It is useful for release planning and ownership mapping.

```mermaid
flowchart LR
      subgraph Presentation Layer
         pages[Next.js Pages\nPublic]
         comps[UI Components\nStadium, Sports, Player, Shared]
      end

      subgraph Application Layer
         routes[Route Handlers\n/api/*]
         services[Domain Logic\nchat, discovery, qr]
      end

      subgraph Data and Integration Layer
         prisma[Prisma Client]
         neon[(Neon PostgreSQL)]
         sql[Neon SQL Driver]
         ext[External Services\nSarvam AI, Cloudinary, Maps]
      end

      pages --> comps
      pages --> routes
      routes --> services
      services --> prisma
      services --> sql
      prisma --> neon
      sql --> neon
      services --> ext
```

## 4) High-Level Functional Map

This map summarizes key product capabilities by user-facing functional areas.
It helps align product and engineering scope without implementation-level complexity.
Use it as a blueprint for feature planning.

```mermaid
mindmap
   root((InStadium Web))
      Discovery
         Home
         Search
         Sports Catalog
         Stadium Listing
      Stadium Experience
         Stadium Detail Page
         Gallery
         Timeline
         Matches
         Nearby Stadiums
         Map Experience
      Player Experience
         Player Detail
         Story and Timeline
         Associated Stadiums
      Engagement
         Chat Assistance
         Sport Booking Modal
      Operations
         Data Utilities
```

## 5) Routing Architecture

This diagram explains how public routes, dynamic pages, and API routes are organized.
It reflects the App Router structure and route-domain grouping currently used.
Use this for onboarding and navigation across the codebase.

```mermaid
sequenceDiagram
      autonumber
      participant U as User
      participant W as Web App
      participant P as App Router Pages
      participant A as Route Handlers
      participant D as Neon DB

      U->>W: Open home page and browse content
      W->>P: Render public routes like /, /sports, /stadiums, /search
      P->>A: Request dynamic or API-backed data
      A->>D: Read stadium, sport, player, and QR data
      D-->>A: Result set
      A-->>P: JSON payload
      P-->>W: Rendered page content

      U->>W: Open /stadium/:id or /player/:id
      W->>P: Resolve dynamic route
      P->>A: Fetch detail data
      A->>D: Query matching records
      D-->>A: Detail record
      A-->>P: Detail response
      P-->>W: Detail page displayed
```

## 6) Data Flow Diagrams

### DFD Level 0 (Context)

This diagram represents the platform as a single process and focuses on external exchanges.
It shows what data enters the system and what results are delivered back.
It intentionally avoids internal logic details.

```mermaid
flowchart LR
   U[User] -->|browse, search, chat| P((InStadium Web Platform))
      P -->|pages, recommendations, confirmations| U

      P -->|query/read/write| D[(Operational Data Store)]
      P -->|media fetch/store| M[Media Service]
      P -->|prompt/reply| A[AI Service]
```

### DFD Level 1 (Operational)

This Level 1 model decomposes major flows into domain processes and storage points.
It is a practical reference for feature teams and operations alignment.
It also helps identify process dependencies for reliability planning.

```mermaid
flowchart TB
      U[Visitor]

      P1((P1 Discover Stadiums and Sports))
      P2((P2 View Detail Pages))
      P3((P3 Resolve QR and Deep-Link))
      P4((P4 AI Chat Interaction))

      D1[(Stadium/Sport/Player Data)]
      D2[(QR Mapping Records)]

      E1[Cloudinary]
      E2[Sarvam AI]

      U --> P1
      U --> P2
      U --> P3
      U --> P4

      P1 <--> D1
      P2 <--> D1
      P3 <--> D2
      P4 <--> E2

      P2 <--> E1
```

## 7) Activity Diagram: Stadium Discovery Flow

This activity flow captures the most common public journey from landing page to detailed stadium insight.
It includes search/filter loops and decision points for user refinement.
Use it as a baseline for UX and conversion improvements.

```mermaid
flowchart TD
      S([Start]) --> A[Open Home Page]
      A --> B[Explore Sports and Featured Stadiums]
      B --> C{Need specific result?}
      C -->|Yes| D[Use Search or Sports Filter]
      C -->|No| E[Continue browsing listings]
      D --> F[Fetch filtered data]
      E --> F
      F --> G[Select stadium]
      G --> H[Open Stadium Detail]
      H --> I[Read timeline, matches, players, map]
      I --> J([End])
```

## 8) Activity Diagram: QR Access Lifecycle

This diagram shows the QR-based path from a scanned code to a resolved stadium context.
It represents the core physical-to-digital transition in the platform.
It can later be extended with validation and fallback branches.

```mermaid
flowchart TD
   S([Start]) --> A[Visitor scans QR or opens code link]
   A --> B[Open /qr/:code page]
   B --> C[Call /api/qr/resolve]
   C --> D[(QR Mapping Store)]
   D --> E[Receive mapped stadium data]
   E --> F[Redirect to stadium detail]
   F --> G([End])
```

## 9) Sequence Diagram: Stadium Detail Request

This sequence illustrates how a stadium detail page is resolved at runtime.
It combines dynamic route resolution with API-driven data retrieval.
This is one of the highest-traffic core paths.

```mermaid
sequenceDiagram
      autonumber
      participant U as User Browser
      participant P as Stadium Page
      participant R as /api/stadiums/[id]
      participant DB as Neon DB

      U->>P: Open /stadium/{id}
      P->>R: Fetch stadium payload
      R->>DB: Query stadium + sports + players
      DB-->>R: Result set
      R-->>P: JSON response
      P-->>U: Rendered detail experience
```

## 10) Sequence Diagram: QR Resolution Flow

This sequence describes QR code resolution used for deep-link stadium access.
It validates mapping existence and returns mapped stadium metadata.
This flow supports physical-to-digital transitions during venue visits.

```mermaid
sequenceDiagram
      autonumber
      participant U as User
      participant W as Web QR Page
      participant Q as /api/qr/resolve
      participant DB as QR Mapping Store

      U->>W: Open QR link or scan code
      W->>Q: GET with code parameter
      Q->>DB: Find mapping by qrCode
      DB-->>Q: Mapping + stadium record
      Q-->>W: Resolved payload
      W-->>U: Redirect/display stadium context
```

## 11) Sequence Diagram: Chat Assistance Flow

This sequence shows how user prompts are processed by the chat route.
When AI configuration is available, external model output is returned.
Fallback behavior ensures graceful responses if keys are not configured.

```mermaid
sequenceDiagram
      autonumber
      participant U as User
      participant C as Chat Widget
      participant A as /api/chat
      participant O as Sarvam AI

      U->>C: Ask stadium question
      C->>A: POST message + stadiumName
      alt AI key available
         A->>O: Create completion
         O-->>A: Response text
         A-->>C: Chat reply
      else AI key missing
         A-->>C: Fallback guidance reply
      end
      C-->>U: Display assistant response
```

## 12) State Diagram: User Interaction States

This state model describes major user states during web usage.
It separates browsing, search, detail and QR flows.
It is useful for access-control and navigation consistency checks.

```mermaid
stateDiagram-v2
      [*] --> Landing
      Landing --> Browsing
      Browsing --> SearchMode
      SearchMode --> Browsing
      Browsing --> DetailView
      DetailView --> Browsing
      Browsing --> QRFlow
      QRFlow --> DetailView
      Browsing --> [*]
```

## 13) Domain ER Diagram (High-Level)

This ER view maps the primary domain entities used by the application.
It focuses on core business relationships and avoids low-level field specifics.
Use it for model understanding and future migration planning.

```mermaid
erDiagram
      SPORT }o--o{ STADIUM : played_at
      SPORT ||--o{ PLAYER : categorizes
      STADIUM }o--o{ PLAYER : appears_in
      STADIUM ||--o{ QRMAPPING : has

      SPORT {
         string id
         string name
         string description
      }

      STADIUM {
         string id
         string name
         string city
         int capacity
      }

      PLAYER {
         string id
         string name
         string country
         string sportId
      }

      QRMAPPING {
         string id
         string qrCode
         string stadiumId
         datetime createdAt
      }
```

## 14) Deployment Diagram (Logical)

This diagram represents a production-style logical deployment shape.
It keeps cloud-provider details abstract while showing runtime dependencies.
Use this view for environment planning and operational coordination.

```mermaid
flowchart TB
      subgraph Client
         browser[Web Browser]
      end

      subgraph App Hosting
         nextapp[Next.js Runtime\nPages + API Routes]
      end

      subgraph Data and Services
         neon[(Neon Postgres)]
         media[Cloudinary]
         llm[Sarvam AI]
      end

      browser --> nextapp
      nextapp --> neon
      nextapp --> media
      nextapp --> llm
```

## 15) Repository Architecture

This map helps contributors quickly locate major areas of the codebase.
It reflects current organization by route, component, API, and infrastructure modules.
Use it during onboarding and feature scoping.

```mermaid
flowchart TB
   root["InStadiumWeb"]
   root --> app["src/app"]
   root --> comp["src/components"]
   root --> lib["src/lib"]
   root --> prisma["prisma"]
   root --> assets["public/images"]
   root --> scripts["scripts"]

   app --> pages["Public Pages"]
   app --> api["API route handlers"]
   comp --> stadiumComp["stadium components"]
   comp --> sportsComp["sports components"]
   comp --> playerComp["player components"]
   lib --> dbLib["db and prisma clients"]
   lib --> utilityLib["maps, cloudinary, api helpers"]
   lib --> geoLib["geo distance utility"]
```

## 16) Technical Baseline (Concise)

This section gives a production-grade summary without diving into deep implementation internals.
It is enough for architecture review, release planning, and handoff readiness.
Detailed contracts and runbooks can be added in the reserved section later.

### Stack Snapshot

- Framework: Next.js App Router
- Runtime: React + TypeScript
- Persistence: Neon PostgreSQL
- Data Access: Prisma Client and Neon serverless SQL driver
- Integrations: Sarvam AI chat (English and Hindi), Cloudinary media services
- UI Additions: `BookingModal` component for sport-level event booking flows
- Utilities: `geo.ts` library for proximity-based nearby stadium distance calculation
- Static Assets: Player image set added (`/public/images/players/`) for key cricket, badminton, and tennis athletes
- Data: `sports-data.ts` and `prisma/seed.ts` significantly expanded with richer sport and stadium content

### Runtime Characteristics

- API handlers use dynamic route mode for fresh data paths where required
- Domain routes are grouped by bounded context (stadiums, sports, qr, chat, debug)
- Data retrieval mixes ORM and SQL approaches based on use case complexity

### Security and Access (High Level)

- Public browsing APIs are available for discovery-focused features
- The debug route is disabled in production
- Secret-driven integrations (database and AI/media keys) are environment-configured

### Reliability and Operations (High Level)

- Stateless API route design supports horizontally scalable deployments
- Structured route-level error responses provide operational clarity
- Data-centric operations can be monitored by route domain and environment logs

## 17) Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL connection string (Neon recommended)

### Install and Run

```bash
npm install
npm run dev
```

### Build and Start

```bash
npm run build
npm run start
```

### Minimal Environment Variables

```env
DATABASE_URL=postgres://.../neondb?sslmode=require
SARVAM_API_KEY=optional-for-chat
SARVAM_CHAT_URL=optional-for-chat
SARVAM_MODEL=optional-for-chat
CLOUDINARY_CLOUD_NAME=optional
CLOUDINARY_API_KEY=optional
CLOUDINARY_API_SECRET=optional
CLERK_ISSUER=required-for-app-sign-in-and-tickets
CORS_ORIGIN=optional (defaults to *)
```

### Database Changes for the 3D Venue Guide

```bash
npx prisma db push        # adds the Ticket table
npm run seed:venues       # football, hockey, kabaddi, badminton and tennis venues + players
```

## 17A) 3D Venue Guide and Shared Backend

Every stadium has an interactive 3D model at `/stadium/<id>/3d`: find a seat, walk to it from the best gate, look out from the seat, check simulated gate queues and find nearby facilities. The same Next.js API now serves both the website and the mobile app (InStadiumApp), so there is one backend for both.

### How a venue is modelled

A venue is a short spec (`src/lib/venue3d/venues.ts`): bowl shape, field size, stands with their angles, tiers, gates and capacity. The generator (`src/lib/venue3d/geometry.ts`) builds everything else:

- The seating bowl is a family of offset superellipses around the field (`n = 2` for round/oval grounds, `n = 6` for rectangular stadiums and indoor arenas).
- Rows are added tier by tier until each tier holds its share of the official capacity, so the model's seat count is calibrated to the real stadium (within ~0–8%).
- Seats are placed along each row by arc length and split into blocks with aisles; each seat gets a position and a facing angle.
- Routes go gate → concourse → tunnel or stairway → aisle → seat, with turn-by-turn text.
- `src/lib/venue3d/crowd.ts` simulates gate queues (logistic arrival curve, turnstile throughput), and `plan.ts` picks the gate with the lowest walking + queueing time.

- Facility routes go the other way: seat → nearer aisle → tunnel or stairs → concourse → food court, restroom, first aid, etc. (parking continues out through the nearest gate). Facilities are ranked by real walking distance from the seat.
- A **match simulation** (`src/components/stadium3d/scene/players/`) puts animated players on the field for each sport: bowler, batsmen and fielders in cricket; two 11-a-side teams passing and shooting in football and hockey; raids and tackles in kabaddi; rallies in badminton and tennis. It is decoration only and can be switched off with "Match sim".

- **Learn the sport** from the 3D view (top-right buttons):
  - *Why {sport}?*: benefits, motivation and how to get started.
  - *History* and *Legends*: an animated map (Leaflet) that flies from place to place, drawing the journey and showing each milestone. Content lives in `src/lib/sport-stories.ts`.
  - *Rulebook*: pick a rule and a scripted demonstration plays on the venue's own field: players, ball, highlighted lines/zones/cards and step-by-step captions synced to the animation (`src/components/stadium3d/scene/rules/`).

13 venues across all six sports have curated specs (stand names, arrangement). Any other stadium gets a generated layout from its sport and capacity. Layouts, gates and facilities are estimates and are labelled as such in the UI; queue times are simulated.

```mermaid
flowchart LR
      spec[Venue spec\nstands, tiers, gates, capacity]
      gen[Generator\nrows calibrated to capacity]
      layout[Layout\nseats, blocks, aisles]
      route[Routing\ngate to seat]
      crowd[Crowd simulation\ngate queues]
      viewer[3D viewer\nthree.js / react-three-fiber]
      api[API for the app\nlayout, directions, crowd]

      spec --> gen --> layout
      layout --> route
      layout --> crowd
      layout --> viewer
      route --> viewer
      crowd --> viewer
      route --> api
      crowd --> api
      layout --> api
```

### API Added for the App

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/stadiums/:id/layout` | Stands → levels → blocks → seats per row, gates, facilities |
| GET | `/api/stadiums/:id/directions?stand&level&block&row&seat[&stepFree=1&minutesToStart=45]` | Best gate, walking distance, queue, step-by-step directions |
| GET | `/api/stadiums/:id/crowd?minutesToStart=45` | Simulated queue at every gate |
| GET | `/api/stadiums/:id/facility-route?stand&level&block&row&seat[&type=restroom\|food\|firstaid\|water\|merch\|atm\|parking][&facility=<id>]` | Walking directions from a seat to the nearest facility of a type, a specific facility, or (no filter) the nearest of every type |
| GET / POST | `/api/tickets` | Signed-in user's ticket wallet (Clerk bearer token) |
| GET / DELETE | `/api/tickets/:id` | One ticket |
| POST | `/api/inquiries` | Stadium inquiry form (moved from the old Express backend) |

### Viewer Query Parameters

`/stadium/<id>/3d?stand=north&level=1&block=C&row=12&seat=7&embed=1&autoplay=walk`

- `stand, level, block, row, seat`: open with that seat selected
- `embed=1`: hide site navigation (used by the app's WebView)
- `autoplay=walk|seat`: start the guided walk or the seat view straight away

The "Send to InStadium app" button shows a QR code (`instadiumapp://add-ticket?...`) that opens the app's add-ticket screen with the seat filled in.

## 18) Reserved Space for Deep Technical Documentation

These placeholders are intentionally left for phase-2 technical depth so this README stays clear but complete.

### 18.1 API Contracts (To Be Added)

- Endpoint request and response schemas
- Error catalog and status-code matrix
- Auth and permission matrix by route

### 18.2 Data and Schema (To Be Added)

- Full ERD with constraints and indexing strategy
- Migration policy and backward compatibility approach
- Data retention and archival standards

### 18.3 Security and Compliance (To Be Added)

- Threat model and trust boundaries
- Secret rotation and key-management standards
- Audit and monitoring controls

### 18.4 Performance and Reliability (To Be Added)

- SLO and error budget targets
- Capacity and load test strategy
- Incident response and rollback playbooks

### 18.5 CI/CD and Release Engineering (To Be Added)

- Branch and environment promotion strategy
- Quality gates and release checklist
- Rollback and hotfix policies

## 19) Documentation Status

- High-level architecture: complete
- High-level data flows: complete
- Activity and sequence modeling: complete
- Technical baseline summary: complete
- Deep technical appendix content: intentionally reserved
