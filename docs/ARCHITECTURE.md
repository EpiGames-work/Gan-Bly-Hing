# Architecture

## Overview

Gan-Bly-Hing is a full-stack Next.js application. The web pages, JSON API
handlers, and server-side business logic live in one repository and run in the
same application. PostgreSQL stores application data; Prisma ORM 8 provides the
database contract and typed access.

The architecture separates HTTP and page composition from reusable business
operations:

```text
Browser
  ├── Pages ──> React components and client hooks
  └── JSON requests ──> Next.js route handlers
                             ├── authentication and input checks
                             ├── domain logic in src/libs/
                             └── Prisma client ──> PostgreSQL
```

## Application layers

| Location | Responsibility |
| - | - |
| `src/app/` | Next.js App Router pages, layouts, and API route handlers. Route handlers translate HTTP requests and domain errors into JSON responses. |
| `src/components/` | Shared and feature-specific UI. Components marked with `"use client"` handle browser interactions. |
| `src/hooks/` | Client-side state and requests, grouped by feature. |
| `src/providers/` | React context shared across the UI, including the current user's public authentication state. |
| `src/libs/` | Server-side application and domain logic: authentication, email, tournament bracket generation, and match-result handling. |
| `src/prisma/` | The Prisma contract, database client, generated contract files, and migrations. |

Pages and API endpoints are colocated by feature under `src/app/`. For example,
tournament pages are under `src/app/tournaments/`, while their JSON endpoints
are under `src/app/api/tournaments/`.

## Request and domain flows

### Authentication

1. Client forms call the authentication endpoints under `/api/auth/`.
2. Route handlers validate input and use helpers in `src/libs/auth/` for user
   creation, password verification, email confirmation, and session handling.
3. A successful login creates a database-backed session and sets an HTTP-only
   session cookie.
4. `CurrentUserProvider` resolves that session on the server and initializes
   the client-side auth context with a public user representation.
5. Protected API operations call `getCurrentUser()` and check the user's role
   where required.

### Tournament architecture

The current tournament workflow is:

1. **Create:** an admin uses the creation modal and form. `POST /api/tournaments`
   creates the tournament and finds or creates its game in a transaction. The
   status is `DRAFT` or `REGISTRATION_OPEN`.
2. **Register teams:** an admin adds teams while registration is open. The
   endpoint creates the team, its captain membership, and its tournament
   registration with the next seed. Registration closes for changes once
   matches exist.
3. **Generate the bracket:** an admin can generate a bracket after at least two
   registered teams have seeds. The pure bracket function calculates rounds,
   seed positions, and byes; the persistence function writes matches and slots.
4. **Record results:** an admin submits two scores for a scheduled or live
   match. The result is stored, the match is completed, and its winner advances
   to the corresponding slot in the next round.
5. **Display:** the detail API returns the tournament, registered teams,
   stages, matches, slots, and scores. The client reloads this data after a
   successful management action.

The API handlers own HTTP concerns: parsing and validating requests,
authentication/authorization, status codes, and JSON responses. The bracket
algorithm is independent of the database. Bracket persistence and result
submission live in `src/libs/tournament/` and use transactions; the relevant
tournament, stage, or match is locked to avoid conflicting updates.

#### Find the right files

| Task | Start here | Related implementation |
| - | - | - |
| List public tournaments | [TournamentList.tsx](../src/components/tournament/TournamentList.tsx) | [Tournament list page](../src/app/tournaments/page.tsx) → `GET /api/tournaments` in [tournament collection route](../src/app/api/tournaments/route.ts) |
| Create a tournament | [CreateTournamentModal.tsx](../src/components/tournament/CreateTournamentModal.tsx) and [CreateTournamentForm.tsx](../src/components/tournament/CreateTournamentForm.tsx) | `POST /api/tournaments` in [tournament collection route](../src/app/api/tournaments/route.ts); API integration test: [createTournamentApi.test.ts](../src/libs/tournament/createTournamentApi.test.ts) |
| Load tournament details / change the detail response | [Tournament detail page](../src/app/tournaments/%5BtournamentId%5D/page.tsx) and [TournamentDetail.tsx](../src/components/tournament/TournamentDetail.tsx) | `GET /api/tournaments/[tournamentId]` in [tournament detail route](../src/app/api/tournaments/%5BtournamentId%5D/route.ts). Update the response parser in `TournamentDetail.tsx` when its JSON shape changes. |
| Add a team to a tournament | The team form and `addTeam` action in [TournamentDetail.tsx](../src/components/tournament/TournamentDetail.tsx) | `POST /api/tournaments/[tournamentId]/teams` in [team registration route](../src/app/api/tournaments/%5BtournamentId%5D/teams/route.ts) |
| Change seeding or bracket rules | [bracket.ts](../src/libs/tournament/bracket.ts) | Bracket endpoint: [bracket route](../src/app/api/tournaments/%5BtournamentId%5D/bracket/route.ts); persistence: [persistBracket.ts](../src/libs/tournament/persistBracket.ts); algorithm and persistence tests: [bracket.test.ts](../src/libs/tournament/bracket.test.ts), [persistBracket.test.ts](../src/libs/tournament/persistBracket.test.ts) |
| Change the bracket display | [TournamentBracket.tsx](../src/components/tournament/TournamentBracket.tsx) | Match cards and score form are in [TournamentDetail.tsx](../src/components/tournament/TournamentDetail.tsx) |
| Change score validation or winner advancement | [submitMatchResult.ts](../src/libs/tournament/submitMatchResult.ts) | HTTP endpoint: [result route](../src/app/api/tournaments/%5BtournamentId%5D/matches/%5BmatchId%5D/result/route.ts); test: [submitMatchResult.test.ts](../src/libs/tournament/submitMatchResult.test.ts) |
| Change tournament tables or relations | [contract.prisma](../src/prisma/contract.prisma) | Follow the contract and migration workflow in [CONTRIBUTING.md](../CONTRIBUTING.md) |

#### Current format support

The schema has both `SINGLE_ELIMINATION` and `GROUP_STAGE` stage formats, but
bracket generation and result submission currently implement only
`SINGLE_ELIMINATION`. Adding another format requires work in the generation
and persistence logic, its API rules, the detail/bracket UI, and focused tests;
adding an enum value alone does not implement the format.

## Data and persistence

- `src/prisma/contract.prisma` is the source of truth for the database contract.
- `src/prisma/contract.json` and `src/prisma/contract.d.ts` are generated
  artifacts; do not edit them manually.
- `src/prisma/db.ts` loads the emitted contract and creates the PostgreSQL
  client using `DATABASE_URL`.
- Schema changes are tracked through Prisma migrations in
  `src/prisma/migrations/`.
- The local development services are defined in `docker-compose.yml`:
  PostgreSQL stores application data and Mailpit captures development email.

Follow [CONTRIBUTING.md](../CONTRIBUTING.md) when changing the contract,
generating its artifacts, or creating and applying migrations.

## Current scope

The implemented application includes account authentication and core
tournament management. Match predictions and Pick’em models are not currently
part of the active Prisma contract; the related definitions remain commented
out. The product context and data-model decision are documented in
[ADR 0001](adr/0001-stack-technique.md) and
[ADR 0002](adr/0002-modele-donnees-tournoi.md).

## Related documentation

- [Technologies](TECHNOLOGIES.md) — stack and versions.
- [Repository organization](ORGANIZATION.md) — directory layout and naming.
- [Contributing](../CONTRIBUTING.md) — setup, development commands, and
  database workflow.
