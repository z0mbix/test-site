import { eq, and, desc } from 'drizzle-orm';
import { db } from '$lib/server/db';
import {
	eventAttendances,
	events,
	type EventAttendance,
	type NewEventAttendance
} from '$lib/server/db/schema';
import { generateId } from '$lib/utils/id';
import { eventService } from './event.service';

export interface AttendanceResult {
	success: boolean;
	attendance?: EventAttendance;
	error?: string;
	status?: 'confirmed' | 'waitlisted';
}

export const attendanceService = {
	async register(eventId: string, userId: string, notes?: string): Promise<AttendanceResult> {
		// Check if already registered
		const existing = await this.findByEventAndUser(eventId, userId);
		if (existing && existing.status !== 'cancelled') {
			return { success: false, error: 'You are already registered for this event' };
		}

		// Check event capacity
		const event = await eventService.findById(eventId);
		if (!event) {
			return { success: false, error: 'Event not found' };
		}

		if (event.status !== 'published') {
			return { success: false, error: 'Event is not open for registration' };
		}

		const currentCount = await eventService.getAttendeeCount(eventId);
		const hasCapacity = !event.maxAttendees || currentCount < event.maxAttendees;

		const status = hasCapacity ? 'confirmed' : 'waitlisted';

		const newAttendance: NewEventAttendance = {
			id: generateId(),
			eventId,
			userId,
			status,
			registeredAt: new Date(),
			notes
		};

		await db.insert(eventAttendances).values(newAttendance);

		return {
			success: true,
			attendance: newAttendance as EventAttendance,
			status
		};
	},

	async cancel(eventId: string, userId: string): Promise<AttendanceResult> {
		const existing = await this.findByEventAndUser(eventId, userId);
		if (!existing) {
			return { success: false, error: 'Registration not found' };
		}

		await db
			.update(eventAttendances)
			.set({ status: 'cancelled' })
			.where(eq(eventAttendances.id, existing.id));

		// Promote first waitlisted person if there was a confirmed cancellation
		if (existing.status === 'confirmed') {
			await this.promoteFromWaitlist(eventId);
		}

		return { success: true };
	},

	async promoteFromWaitlist(eventId: string): Promise<void> {
		const waitlisted = await db
			.select()
			.from(eventAttendances)
			.where(and(eq(eventAttendances.eventId, eventId), eq(eventAttendances.status, 'waitlisted')))
			.orderBy(eventAttendances.registeredAt)
			.limit(1);

		if (waitlisted.length > 0) {
			await db
				.update(eventAttendances)
				.set({ status: 'confirmed' })
				.where(eq(eventAttendances.id, waitlisted[0].id));
		}
	},

	async findByEventAndUser(eventId: string, userId: string): Promise<EventAttendance | undefined> {
		const result = await db
			.select()
			.from(eventAttendances)
			.where(and(eq(eventAttendances.eventId, eventId), eq(eventAttendances.userId, userId)))
			.limit(1);
		return result[0];
	},

	async getByEvent(eventId: string): Promise<EventAttendance[]> {
		return db
			.select()
			.from(eventAttendances)
			.where(and(eq(eventAttendances.eventId, eventId), eq(eventAttendances.status, 'confirmed')))
			.orderBy(eventAttendances.registeredAt);
	},

	async getByUser(userId: string): Promise<(EventAttendance & { event: typeof events.$inferSelect })[]> {
		const results = await db.query.eventAttendances.findMany({
			where: eq(eventAttendances.userId, userId),
			with: {
				event: true
			},
			orderBy: desc(eventAttendances.registeredAt)
		});
		return results;
	},

	async isUserRegistered(eventId: string, userId: string): Promise<boolean> {
		const attendance = await this.findByEventAndUser(eventId, userId);
		return attendance !== undefined && attendance.status !== 'cancelled';
	},

	async checkCapacity(eventId: string): Promise<boolean> {
		const event = await eventService.findById(eventId);
		if (!event || !event.maxAttendees) return true;

		const currentCount = await eventService.getAttendeeCount(eventId);
		return currentCount < event.maxAttendees;
	}
};
