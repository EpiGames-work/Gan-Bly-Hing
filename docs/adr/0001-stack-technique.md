# ADR 0001 — Choice of the EPIck’em Technical Stack

- Status: Accepted
- Date: 2026-11-12

## Context

We need to build an esports-oriented web platform for tournament management and predictions. This is an educational project with no existing foundation. We need to deliver a clean repository, clear working conventions, a reliable database, and a local environment that is easy to reproduce.

The product covers several needs:

- managing internal and imported tournaments;
- individual and team registrations;
- results and tournament brackets;
- match predictions;
- custom Pick’em questions;
- leaderboards and a live dashboard.

We therefore need to choose a technology stack that is robust enough for the business logic while remaining simple enough for an academic project, with low setup costs and manageable maintenance.

## Decision

We have selected the following stack:

- Next.js 16 + React 19 + TypeScript;
- Prisma ORM + PostgreSQL;
- Docker Compose for the development environment;
- Tailwind CSS for the UI;
- Biome for linting and formatting;
- GitHub Actions for CI;
- pnpm as the package manager.

## Rationale

### Next.js + React + TypeScript

This combination provides a modern, consistent foundation for a full-stack web project. It lets us organize the frontend and API routes in the same repository without having to build an entirely custom architecture from scratch.

### Prisma + PostgreSQL

The core of the product relies on complex relationships: tournaments, players, teams, stages, matches, results, predictions, leaderboards, and Pick’em questions. Prisma provides clear data modeling, strong schema validation, and typed database access.

PostgreSQL is well suited to this relational model and to managing a volume of data that will grow with tournaments and predictions.

### Docker Compose

The local database must be easy for all contributors to start. Docker makes it possible to reproduce a consistent environment without relying on a fragile local PostgreSQL installation.

### Tailwind CSS

Tailwind is useful for quickly building readable, consistent interfaces, especially in a project where the admin, public, and dashboard screens should look polished without adding much design overhead.

### Biome + CI

The repository needs to remain clean and consistent. Biome standardizes formatting and quality checks, while GitHub Actions ensures these checks run automatically on changes.

## Consequences

### Advantages

- a consistent architecture that is quick to set up;
- a structured data model from the start;
- an excellent starting point for an educational project;
- technical documentation that is easier to maintain;
- good alignment with Epitech project principles (quality, CI, and a clean repository).

### Drawbacks / risks

- the stack is heavier than a minimal application;
- Prisma 8 is still a release candidate, so we need to keep an eye on changes and versions;
- we need to maintain disciplined modeling to avoid quickly ending up with a monolith without a clear separation of responsibilities.

## Alternatives Considered

### Node.js + Express + PostgreSQL

This is a viable option, but it requires more work on the frontend and overall structure. It is less natural for a modern project with API routes and screens in the same repository.

### Supabase

It is very quick to set up, but less suited to an architecture where we want to explicitly control the business logic, Prisma models, and repository structure for educational purposes.

### Python + FastAPI + Separate Frontend

This is an interesting option for business rules, but less consistent with a modern frontend environment and a unified full-stack project in the same repository.

## Conclusion

This stack strikes a good balance between robustness, quick setup, and development quality. It provides a reliable foundation for building EPIck’em’s core functionality while remaining simple enough to evolve with the project.
