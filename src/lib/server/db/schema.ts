import { sqliteTable, text, integer, real, primaryKey } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// ============ USERS ============
export const users = sqliteTable('users', {
	id: text('id').primaryKey(),
	email: text('email').notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	displayName: text('display_name').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

// ============ SESSIONS (for Lucia) ============
export const sessions = sqliteTable('sessions', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});

// ============ GAMES ============
export const games = sqliteTable('games', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	description: text('description'),
	minPlayers: integer('min_players').notNull().default(1),
	maxPlayers: integer('max_players').notNull().default(4),
	estimatedDuration: integer('estimated_duration'), // in minutes
	imageUrl: text('image_url'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});

// ============ EVENTS ============
export const events = sqliteTable('events', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	description: text('description'),

	// Venue information
	venueName: text('venue_name').notNull(),
	venueAddress: text('venue_address').notNull(),

	// Date/time
	startsAt: integer('starts_at', { mode: 'timestamp' }).notNull(),
	endsAt: integer('ends_at', { mode: 'timestamp' }),

	// Host info
	hostId: text('host_id')
		.notNull()
		.references(() => users.id),
	hostNames: text('host_names').notNull(), // Display names for hosts

	// Event details
	specialInstructions: text('special_instructions'),
	entryCost: real('entry_cost'), // null = free
	entryCostCurrency: text('entry_cost_currency').default('USD'),

	// Capacity
	minAttendees: integer('min_attendees').default(2),
	maxAttendees: integer('max_attendees'), // null = unlimited

	// Status: draft, published, cancelled, completed
	status: text('status').notNull().default('draft'),

	// Timestamps
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

// ============ EVENT GAMES (many-to-many) ============
export const eventGames = sqliteTable('event_games', {
	id: text('id').primaryKey(),
	eventId: text('event_id')
		.notNull()
		.references(() => events.id, { onDelete: 'cascade' }),
	gameId: text('game_id')
		.notNull()
		.references(() => games.id, { onDelete: 'cascade' }),
	priority: integer('priority').default(0)
});

// ============ EVENT ATTENDANCE ============
export const eventAttendances = sqliteTable('event_attendances', {
	id: text('id').primaryKey(),
	eventId: text('event_id')
		.notNull()
		.references(() => events.id, { onDelete: 'cascade' }),
	userId: text('user_id')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	status: text('status').notNull().default('confirmed'), // confirmed, waitlisted, cancelled
	registeredAt: integer('registered_at', { mode: 'timestamp' }).notNull(),
	notes: text('notes')
});

// ============ CO-HOSTS ============
export const eventCoHosts = sqliteTable(
	'event_co_hosts',
	{
		eventId: text('event_id')
			.notNull()
			.references(() => events.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' })
	},
	(table) => ({
		pk: primaryKey({ columns: [table.eventId, table.userId] })
	})
);

// ============ RELATIONS ============
export const usersRelations = relations(users, ({ many }) => ({
	hostedEvents: many(events),
	attendances: many(eventAttendances),
	sessions: many(sessions),
	coHostedEvents: many(eventCoHosts)
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
	user: one(users, { fields: [sessions.userId], references: [users.id] })
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
	host: one(users, { fields: [events.hostId], references: [users.id] }),
	eventGames: many(eventGames),
	attendances: many(eventAttendances),
	coHosts: many(eventCoHosts)
}));

export const gamesRelations = relations(games, ({ many }) => ({
	eventGames: many(eventGames)
}));

export const eventGamesRelations = relations(eventGames, ({ one }) => ({
	event: one(events, { fields: [eventGames.eventId], references: [events.id] }),
	game: one(games, { fields: [eventGames.gameId], references: [games.id] })
}));

export const eventAttendancesRelations = relations(eventAttendances, ({ one }) => ({
	event: one(events, { fields: [eventAttendances.eventId], references: [events.id] }),
	user: one(users, { fields: [eventAttendances.userId], references: [users.id] })
}));

export const eventCoHostsRelations = relations(eventCoHosts, ({ one }) => ({
	event: one(events, { fields: [eventCoHosts.eventId], references: [events.id] }),
	user: one(users, { fields: [eventCoHosts.userId], references: [users.id] })
}));

// ============ TYPE EXPORTS ============
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type Game = typeof games.$inferSelect;
export type NewGame = typeof games.$inferInsert;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type EventGame = typeof eventGames.$inferSelect;
export type EventAttendance = typeof eventAttendances.$inferSelect;
export type NewEventAttendance = typeof eventAttendances.$inferInsert;
