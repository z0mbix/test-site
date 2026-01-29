import { eq, desc, gte, and, sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import {
	events,
	eventGames,
	eventAttendances,
	type Event,
	type NewEvent
} from '$lib/server/db/schema';
import { generateId } from '$lib/utils/id';
import type { CreateEventInput, UpdateEventInput } from '$lib/schemas/event.schema';

export interface EventQueryOptions {
	status?: string;
	hostId?: string;
	fromDate?: Date;
	limit?: number;
	offset?: number;
}

export interface EventWithDetails extends Event {
	attendeeCount: number;
	games: { id: string; name: string; minPlayers: number; maxPlayers: number }[];
}

export const eventService = {
	async findAll(options: EventQueryOptions = {}): Promise<Event[]> {
		const { status, hostId, fromDate, limit = 50, offset = 0 } = options;

		const conditions = [];

		if (status) {
			conditions.push(eq(events.status, status));
		}

		if (hostId) {
			conditions.push(eq(events.hostId, hostId));
		}

		if (fromDate) {
			conditions.push(gte(events.startsAt, fromDate));
		}

		let query = db.select().from(events);

		if (conditions.length > 0) {
			query = query.where(and(...conditions)) as typeof query;
		}

		return query.orderBy(desc(events.startsAt)).limit(limit).offset(offset);
	},

	async findById(id: string): Promise<Event | undefined> {
		const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
		return result[0];
	},

	async findByIdWithDetails(id: string): Promise<EventWithDetails | undefined> {
		const event = await this.findById(id);
		if (!event) return undefined;

		const [attendeeCount, eventGameRows] = await Promise.all([
			this.getAttendeeCount(id),
			db.query.eventGames.findMany({
				where: eq(eventGames.eventId, id),
				with: {
					game: true
				}
			})
		]);

		return {
			...event,
			attendeeCount,
			games: eventGameRows.map((eg) => ({
				id: eg.game.id,
				name: eg.game.name,
				minPlayers: eg.game.minPlayers,
				maxPlayers: eg.game.maxPlayers
			}))
		};
	},

	async findByHost(hostId: string): Promise<Event[]> {
		return db
			.select()
			.from(events)
			.where(eq(events.hostId, hostId))
			.orderBy(desc(events.startsAt));
	},

	async create(hostId: string, data: CreateEventInput): Promise<Event> {
		const now = new Date();

		const newEvent: NewEvent = {
			id: generateId(),
			name: data.name,
			description: data.description,
			venueName: data.venueName,
			venueAddress: data.venueAddress,
			startsAt: data.startsAt,
			endsAt: data.endsAt,
			hostId,
			hostNames: data.hostNames,
			specialInstructions: data.specialInstructions,
			entryCost: data.entryCost,
			entryCostCurrency: data.entryCostCurrency,
			minAttendees: data.minAttendees,
			maxAttendees: data.maxAttendees,
			status: 'draft',
			createdAt: now,
			updatedAt: now
		};

		await db.insert(events).values(newEvent);

		// Add games if provided
		if (data.gameIds && data.gameIds.length > 0) {
			await this.setGames(newEvent.id, data.gameIds);
		}

		return newEvent as Event;
	},

	async update(id: string, data: UpdateEventInput): Promise<Event | undefined> {
		const { gameIds, ...updateData } = data;

		await db
			.update(events)
			.set({ ...updateData, updatedAt: new Date() })
			.where(eq(events.id, id));

		if (gameIds !== undefined) {
			await this.setGames(id, gameIds);
		}

		return this.findById(id);
	},

	async delete(id: string): Promise<void> {
		await db.delete(events).where(eq(events.id, id));
	},

	async setGames(eventId: string, gameIds: string[]): Promise<void> {
		// Remove existing games
		await db.delete(eventGames).where(eq(eventGames.eventId, eventId));

		// Add new games
		if (gameIds.length > 0) {
			const newEventGames = gameIds.map((gameId, index) => ({
				id: generateId(),
				eventId,
				gameId,
				priority: index
			}));

			await db.insert(eventGames).values(newEventGames);
		}
	},

	async getAttendeeCount(eventId: string): Promise<number> {
		const result = await db
			.select({ count: sql<number>`count(*)` })
			.from(eventAttendances)
			.where(and(eq(eventAttendances.eventId, eventId), eq(eventAttendances.status, 'confirmed')));

		return result[0]?.count ?? 0;
	},

	async isHost(eventId: string, userId: string): Promise<boolean> {
		const event = await this.findById(eventId);
		return event?.hostId === userId;
	}
};
