#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/328d326acdad6d8052de3212c54635c7301d6a0d2a723064b02aafbaea768a76/contract';
import endContract from '../../snapshots/328d326acdad6d8052de3212c54635c7301d6a0d2a723064b02aafbaea768a76/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a6c22088d5127acf5293d8a53b6564c88db061c365a8c25c3ba9b22db8352e02/contract';
import startContract from '../../snapshots/a6c22088d5127acf5293d8a53b6564c88db061c365a8c25c3ba9b22db8352e02/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'MatchStatus',
        members: ['SCHEDULED', 'LIVE', 'COMPLETED', 'SKIP', 'CANCELLED'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'RegistrationStatus',
        members: ['REGISTERED', 'WITHDRAWN'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StageFormat',
        members: ['SINGLE_ELIMINATION', 'GROUP_STAGE'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'TournamentStatus',
        members: ['DRAFT', 'REGISTRATION_OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'TournamentVisibility',
        members: ['PUBLIC', 'PRIVATE'],
      }),
      this.createTable({
        schema: 'public',
        table: 'Game',
        columns: [
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Match',
        columns: [
          col('groupId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('roundNumber', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('scheduledAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('stageId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', '"MatchStatus"', {
            notNull: true,
            default: lit('SCHEDULED'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'MatchStatus' } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MatchResult',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('matchId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('slot1Score', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('slot2Score', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('winnerTeamId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MatchSlot',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('matchId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slotNumber', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sourceMatchId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('teamId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Stage',
        columns: [
          col('bestOf', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('format', '"StageFormat"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StageFormat' } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('tournamentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'StageQualification',
        columns: [
          col('groupId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sourceRank', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('targetSeed', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('targetStageId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Team',
        columns: [
          col('captainId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TeamMember',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('teamId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Tournament',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('endsAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('gameId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organizerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startsAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('status', '"TournamentStatus"', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'TournamentStatus' } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('visibility', '"TournamentVisibility"', {
            notNull: true,
            default: lit('PUBLIC'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'TournamentVisibility' } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TournamentGroup',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stageId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TournamentRegistration',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('seed', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('status', '"RegistrationStatus"', {
            notNull: true,
            default: lit('REGISTERED'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'RegistrationStatus' } },
          }),
          col('teamId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tournamentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Game',
        constraint: 'Game_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Match',
        constraint: 'Match_stageId_roundNumber_position_key',
        columns: ['stageId', 'roundNumber', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MatchResult',
        constraint: 'MatchResult_matchId_key',
        columns: ['matchId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MatchSlot',
        constraint: 'MatchSlot_matchId_slotNumber_key',
        columns: ['matchId', 'slotNumber'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Stage',
        constraint: 'Stage_tournamentId_position_key',
        columns: ['tournamentId', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'StageQualification',
        constraint: 'StageQualification_groupId_sourceRank_key',
        columns: ['groupId', 'sourceRank'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'StageQualification',
        constraint: 'StageQualification_targetStageId_targetSeed_key',
        columns: ['targetStageId', 'targetSeed'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TeamMember',
        constraint: 'TeamMember_userId_teamId_key',
        columns: ['userId', 'teamId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TournamentGroup',
        constraint: 'TournamentGroup_stageId_name_key',
        columns: ['stageId', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TournamentGroup',
        constraint: 'TournamentGroup_stageId_position_key',
        columns: ['stageId', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TournamentRegistration',
        constraint: 'TournamentRegistration_tournamentId_teamId_key',
        columns: ['tournamentId', 'teamId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TournamentRegistration',
        constraint: 'TournamentRegistration_tournamentId_seed_key',
        columns: ['tournamentId', 'seed'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Match',
        index: 'Match_groupId_idx_e2fb5578',
        columns: ['groupId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Match',
        index: 'Match_stageId_idx_43a99835',
        columns: ['stageId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MatchResult',
        index: 'MatchResult_winnerTeamId_idx_a56a801d',
        columns: ['winnerTeamId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MatchSlot',
        index: 'MatchSlot_matchId_idx_4caf5ecc',
        columns: ['matchId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MatchSlot',
        index: 'MatchSlot_sourceMatchId_idx_7d5784b9',
        columns: ['sourceMatchId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MatchSlot',
        index: 'MatchSlot_teamId_idx_f2b72ab3',
        columns: ['teamId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Stage',
        index: 'Stage_tournamentId_idx_d0bd97a6',
        columns: ['tournamentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'StageQualification',
        index: 'StageQualification_groupId_idx_e2fb5578',
        columns: ['groupId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'StageQualification',
        index: 'StageQualification_targetStageId_idx_9ddaa287',
        columns: ['targetStageId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Team',
        index: 'Team_captainId_idx_6b236788',
        columns: ['captainId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeamMember',
        index: 'TeamMember_teamId_idx_f2b72ab3',
        columns: ['teamId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TeamMember',
        index: 'TeamMember_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Tournament',
        index: 'Tournament_gameId_idx_6cdb47f8',
        columns: ['gameId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Tournament',
        index: 'Tournament_organizerId_idx_17a44ca9',
        columns: ['organizerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TournamentGroup',
        index: 'TournamentGroup_stageId_idx_43a99835',
        columns: ['stageId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TournamentRegistration',
        index: 'TournamentRegistration_teamId_idx_f2b72ab3',
        columns: ['teamId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TournamentRegistration',
        index: 'TournamentRegistration_tournamentId_idx_d0bd97a6',
        columns: ['tournamentId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Match',
        foreignKey: {
          name: 'Match_stageId_fkey',
          columns: ['stageId'],
          references: { schema: 'public', table: 'Stage', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Match',
        foreignKey: {
          name: 'Match_groupId_fkey',
          columns: ['groupId'],
          references: { schema: 'public', table: 'TournamentGroup', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MatchResult',
        foreignKey: {
          name: 'MatchResult_matchId_fkey',
          columns: ['matchId'],
          references: { schema: 'public', table: 'Match', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MatchResult',
        foreignKey: {
          name: 'MatchResult_winnerTeamId_fkey',
          columns: ['winnerTeamId'],
          references: { schema: 'public', table: 'Team', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MatchSlot',
        foreignKey: {
          name: 'MatchSlot_matchId_fkey',
          columns: ['matchId'],
          references: { schema: 'public', table: 'Match', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MatchSlot',
        foreignKey: {
          name: 'MatchSlot_teamId_fkey',
          columns: ['teamId'],
          references: { schema: 'public', table: 'Team', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MatchSlot',
        foreignKey: {
          name: 'MatchSlot_sourceMatchId_fkey',
          columns: ['sourceMatchId'],
          references: { schema: 'public', table: 'Match', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Stage',
        foreignKey: {
          name: 'Stage_tournamentId_fkey',
          columns: ['tournamentId'],
          references: { schema: 'public', table: 'Tournament', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StageQualification',
        foreignKey: {
          name: 'StageQualification_groupId_fkey',
          columns: ['groupId'],
          references: { schema: 'public', table: 'TournamentGroup', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StageQualification',
        foreignKey: {
          name: 'StageQualification_targetStageId_fkey',
          columns: ['targetStageId'],
          references: { schema: 'public', table: 'Stage', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Team',
        foreignKey: {
          name: 'Team_captainId_fkey',
          columns: ['captainId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TeamMember',
        foreignKey: {
          name: 'TeamMember_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TeamMember',
        foreignKey: {
          name: 'TeamMember_teamId_fkey',
          columns: ['teamId'],
          references: { schema: 'public', table: 'Team', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Tournament',
        foreignKey: {
          name: 'Tournament_gameId_fkey',
          columns: ['gameId'],
          references: { schema: 'public', table: 'Game', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Tournament',
        foreignKey: {
          name: 'Tournament_organizerId_fkey',
          columns: ['organizerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TournamentGroup',
        foreignKey: {
          name: 'TournamentGroup_stageId_fkey',
          columns: ['stageId'],
          references: { schema: 'public', table: 'Stage', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TournamentRegistration',
        foreignKey: {
          name: 'TournamentRegistration_tournamentId_fkey',
          columns: ['tournamentId'],
          references: { schema: 'public', table: 'Tournament', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'TournamentRegistration',
        foreignKey: {
          name: 'TournamentRegistration_teamId_fkey',
          columns: ['teamId'],
          references: { schema: 'public', table: 'Team', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
