# ADR 0002 — EPIck’em Core Business Data Model

- Status: Confirmed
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
native_enum UserRole {
  ADMIN     = "ADMIN"
  PLAYER    = "PLAYER"
  SPECTATOR = "SPECTATOR"
}

native_enum TournamentVisibility {
    PUBLIC  = "PUBLIC"
    PRIVATE = "PRIVATE"
}

native_enum TournamentStatus {
    DRAFT             = "DRAFT"
    REGISTRATION_OPEN = "REGISTRATION_OPEN"
    IN_PROGRESS       = "IN_PROGRESS"
    COMPLETED         = "COMPLETED"
    CANCELLED         = "CANCELLED"
}

native_enum RegistrationStatus {
    REGISTERED = "REGISTERED"
    WITHDRAWN  = "WITHDRAWN"
}

native_enum StageFormat {
    SINGLE_ELIMINATION = "SINGLE_ELIMINATION"
    GROUP_STAGE        = "GROUP_STAGE"
}

native_enum MatchStatus {
    SCHEDULED = "SCHEDULED"
    LIVE      = "LIVE"
    COMPLETED = "COMPLETED"
    SKIP      = "SKIP"
    CANCELLED = "CANCELLED"
}

model User {
  id                  String                        @id @onCreate(cuid(2))
  email               String                        @unique
  username            String                        @unique
  role                pg.enum(UserRole)             @default("SPECTATOR")
  passwordHash        String
  confirmed           Boolean                       @default(false)
  deletionScheduledAt DateTime(storage: timestamp)?
  createdAt           DateTime(storage: timestamp)  @default(now())
  updatedAt           temporal.UpdatedAt

  sessions          Session[]
  verificationToken VerificationToken[]

  organizerTournaments Tournament[] @relation("TournamentOrganizer")
  captainedTeams       Team[]       @relation("TeamCaptain")
  teamMemberships      TeamMember[]

  @@index([deletionScheduledAt])
}

model Session {
  id        String                       @id @onCreate(cuid(2))
  token     String                       @unique
  userId    String
  user      User                         @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime(storage: timestamp)
  createdAt DateTime(storage: timestamp) @default(now())
}

model VerificationToken {
  id        String                       @id @onCreate(cuid(2))
  token     String                       @unique
  userId    String
  user      User                         @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime(storage: timestamp)
  createdAt DateTime(storage: timestamp) @default(now())
}

model Game {
    id          String       @id @onCreate(cuid(2))
    name        String       @unique
    description String?
    tournaments Tournament[]
}

model Tournament {
    id          String                         @id @onCreate(cuid(2))
    name        String
    description String?
    visibility  pg.enum(TournamentVisibility)  @default("PUBLIC")
    status      pg.enum(TournamentStatus)      @default("DRAFT")
    startsAt    DateTime(storage: timestamp)?
    endsAt      DateTime(storage: timestamp)?
    createdAt   DateTime                       @default(now())
    updatedAt   temporal.UpdatedAt

    gameId      String
    game        Game   @relation(fields: [gameId], references: [id])
    organizerId String
    organizer   User   @relation("TournamentOrganizer", fields: [organizerId], references: [id])

    registrations TournamentRegistration[]
    stages        Stage[]
//    questions     PickEmQuestion[]
}

model TeamMember {
    id     String @id @onCreate(cuid(2))
    userId String
    teamId String

    user User @relation(fields: [userId], references: [id], onDelete: Cascade)
    team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)

    @@unique([userId, teamId])
}

model TournamentRegistration {
    id           String @id @onCreate(cuid(2))
    tournamentId String
    teamId       String
    seed         Int?
    status       pg.enum(RegistrationStatus) @default("REGISTERED")
    createdAt    DateTime @default(now())

    tournament Tournament @relation(fields: [tournamentId], references: [id], onDelete: Cascade)
    team       Team      @relation(fields: [teamId], references: [id])

    @@unique([tournamentId, teamId])
    @@unique([tournamentId, seed])
}

model Stage {
    id           String               @id @onCreate(cuid(2))
    name         String
    position     Int
    format       pg.enum(StageFormat)
    bestOf       Int                  @default(1)
    tournamentId String

    tournament     Tournament            @relation(fields: [tournamentId], references: [id], onDelete: Cascade)
    groups         TournamentGroup[]
    matches        Match[]
    qualifications StageQualification[]

    @@unique([tournamentId, position])
}

model StageQualification {
    id            String @id @onCreate(cuid(2))
    groupId       String
    targetStageId String
    sourceRank    Int
    targetSeed    Int

    group       TournamentGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
    targetStage Stage           @relation(fields: [targetStageId], references: [id], onDelete: Cascade)

    @@unique([groupId, sourceRank])
    @@unique([targetStageId, targetSeed])
}

model TournamentGroup {
    id       String @id @onCreate(cuid(2))
    name     String
    position Int
    stageId  String

    stage          Stage                @relation(fields: [stageId], references: [id], onDelete: Cascade)
    matches        Match[]
    qualifications StageQualification[]

    @@unique([stageId, name])
    @@unique([stageId, position])
}

model Match {
    id          String @id @onCreate(cuid(2))
    roundNumber Int
    position    Int
    status      pg.enum(MatchStatus) @default("SCHEDULED")
    scheduledAt DateTime(storage: timestamp)?
    stageId     String
    groupId     String?

    stage       Stage            @relation(fields: [stageId], references: [id], onDelete: Cascade)
    group       TournamentGroup? @relation(fields: [groupId], references: [id])
    slots       MatchSlot[]      @relation("MatchSlots")
    sourceSlots MatchSlot[]      @relation("SourceMatchSlots")
    result      MatchResult?
    predictions Prediction[]

    @@unique([stageId, roundNumber, position])
}

model MatchSlot {
    id            String @id @onCreate(cuid(2))
    matchId       String
    slotNumber    Int
    teamId        String?
    sourceMatchId String?

    match       Match  @relation("MatchSlots", fields: [matchId], references:[id], onDelete: Cascade)
    team        Team?  @relation("SlotTeam", fields: [teamId], references: [id])
    sourceMatch Match? @relation("SourceMatchSlots", fields: [sourceMatchId], references: [id])

    @@unique([matchId, slotNumber])
}

model MatchResult {
    id           String @id @onCreate(cuid(2))
    matchId      String @unique
    slot1Score   Int?
    slot2Score   Int?
    winnerTeamId String?
    notes        String?

    match      Match @relation(fields: [matchId], references: [id], onDelete: Cascade)
    winnerTeam Team? @relation(fields: [winnerTeamId], references: [id])
}

model Team {
    id        String @id @onCreate(cuid(2))
    name      String
    captainId String

    captain       User                     @relation("TeamCaptain", fields: [captainId], references: [id])
    members       TeamMember[]
    registrations TournamentRegistration[]
    matchSlot     MatchSlot[]              @relation("SlotTeam")
    wonResults    MatchResult[]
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
