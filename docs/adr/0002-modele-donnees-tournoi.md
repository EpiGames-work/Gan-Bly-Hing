# ADR 0002 — EPIck’em Core Business Data Model

- Status: In Progress
- Date: 2026-11-12

## Context

The core of EPIck’em is built around tournaments and predictions. We therefore need to model the following business entities:

- users and their roles;
- supported games;
- tournaments;
- teams and their members;
- competition stages and formats;
- matches and their results;
- public predictions;
- Pick’em questions and their answers;
- leaderboards.

## Decision

We will structure the data model around distinct business domains:

- users and roles;
- games and tournaments;
- teams and participants;
- tournament stages;
- matches and results;
- match predictions;
- custom Pick’em questions;
- leaderboards calculated from results.

The database will be relational, with Prisma as the source of truth for the schema.

## Target Model (Second Draft)

The schema below is an initial business model that may be changed in the future:

```prisma
generator client {
  provider = "prisma-client"
  output   = "../lib/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum UserRole {
  ADMIN
  PLAYER
  SPECTATOR
}

enum TournamentVisibility {
  PUBLIC
  PRIVATE
}

enum StageType {
  GROUP_STAGE
  ELIMINATION
}

enum MatchStatus {
  SCHEDULED
  LIVE
  FINISHED
  CANCELLED
}

model User {
  id                 String   @id @default(cuid())
  email              String   @unique
  username           String   @unique
  role               UserRole @default(SPECTATOR)
  passwordHash       String
  confirmed          Boolean  @default(false)
  deletionScheduledAt DateTime?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  tournaments Tournament[]
  teams       TeamMember[]
  predictions Prediction[]
  sessions           Session[]
  verificationToken  VerificationToken[]

  @@index([deletionScheduledAt])
}

model Game {
  id          String       @id @default(cuid())
  name        String
  description String?
  tournaments Tournament[]
}

model Tournament {
  id          String               @id @default(cuid())
  name        String
  description String?
  visibility  TournamentVisibility @default(PUBLIC)
  startsAt    DateTime?
  endsAt      DateTime?
  createdAt   DateTime             @default(now())
  updatedAt   DateTime             @updatedAt

  game       Game   @relation(fields: [gameId], references: [id])
  gameId     String
  organizer  User   @relation(fields: [organizerId], references: [id])
  organizerId String

  stages     Stage[]
  teams      Team[]
  questions  PickEmQuestion[]
}

model Team {
  id          String   @id @default(cuid())
  name        String
  tag         String?
  createdAt   DateTime @default(now())

  tournament  Tournament @relation(fields: [tournamentId], references: [id])
  tournamentId String

  members     TeamMember[]
  homeMatches Match[]    @relation("HomeTeam")
  onlineMatches Match[]    @relation("OnlineTeam")
}

model TeamMember {
  id      String @id @default(cuid())
  user    User   @relation(fields: [userId], references: [id])
  userId  String
  team    Team   @relation(fields: [teamId], references: [id])
  teamId  String

  @@unique([userId, teamId])
}

model Stage {
  id          String   @id @default(cuid())
  name        String
  type        StageType
  order       Int

  tournament  Tournament @relation(fields: [tournamentId], references: [id])
  tournamentId String

  matches     Match[]
}

model Match {
  id          String      @id @default(cuid())
  status      MatchStatus @default(SCHEDULED)
  scheduledAt DateTime?
  stage       Stage       @relation(fields: [stageId], references: [id])
  stageId     String

  homeTeam    Team        @relation("HomeTeam", fields: [homeTeamId], references: [id])
  homeTeamId  String
  onlineTeam    Team        @relation("OnlineTeam", fields: [onlineTeamId], references: [id])
  onlineTeamId  String

  result      MatchResult?
  predictions Prediction[]
}

model MatchResult {
  id          String   @id @default(cuid())
  match       Match    @relation(fields: [matchId], references: [id])
  matchId     String   @unique
  homeScore   Int?
  onlineScore   Int?
  winnerTeamId String?
  notes       String?
}

model Prediction {
  id        String   @id @default(cuid())
  user      User     @relation(fields: [userId], references: [id])
  userId    String
  match     Match    @relation(fields: [matchId], references: [id])
  matchId   String
  homeScore Int?
  onlineScore Int?
  createdAt DateTime @default(now())

  @@unique([userId, matchId])
}

model Session {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model VerificationToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model PickEmQuestion {
  id          String        @id @default(cuid())
  tournament  Tournament    @relation(fields: [tournamentId], references: [id])
  tournamentId String
  question    String
  closesAt    DateTime?
  options     PickEmChoice[]
}

model PickEmChoice {
  id          String          @id @default(cuid())
  question    PickEmQuestion  @relation(fields: [questionId], references: [id])
  questionId  String
  label       String
  isCorrect   Boolean?
}
```

## Rationale

- it fits the product's rules: tournaments, teams, matches, predictions, and Pick’em;
- it reduces the risk of creating an overly generic model;
- it provides a practical foundation for the MVP;
- it remains understandable and easy to modify as the project progresses;
- it allows more advanced features to be added later (detailed leaderboards, registrations with approval, notifications, etc.).

## Consequences

### Advantages

- business relationships are clear;
- tournament and prediction logic will be easier to implement;
- the schema provides a foundation for the API, admin pages, and public dashboard.

### Limitations of This First Version

- the model does not yet cover advanced cases (double elimination, complex round-robin formats, private groups, etc.);
- leaderboards are not yet represented as a separate entity, but can be added later if needed;
- handling data imported from start.gg will need to be designed separately in the connector layer.

## Future Evolution

As the product evolves, this model may be extended to include:

- open registrations / waitlists;
- private groups among friends;
- detailed leaderboards per tournament;
- more advanced match statuses;
- Pick’em formats with multiple answers;
- external connectors and a cache for imported data;
- notifications and badges.

## Conclusion

The data model should reflect the core of the product, not a generic application example. This version is a good starting point for building EPIck’em's functionality and provides a consistent foundation for future iterations.
