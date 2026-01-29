import { describe, it, expect } from 'vitest';
import { createEventSchema } from '$lib/schemas/event.schema';

describe('createEventSchema', () => {
	const futureDate = new Date(Date.now() + 86400000); // tomorrow

	it('should validate a valid event', () => {
		const validEvent = {
			name: 'Board Game Night',
			venueName: 'Community Center',
			venueAddress: '123 Main St',
			startsAt: futureDate,
			hostNames: 'John Doe',
			minAttendees: 2,
			maxAttendees: 10
		};

		const result = createEventSchema.safeParse(validEvent);
		expect(result.success).toBe(true);
	});

	it('should validate event with all optional fields', () => {
		const validEvent = {
			name: 'Full Event',
			description: 'A great event',
			venueName: 'Community Center',
			venueAddress: '123 Main St',
			startsAt: futureDate,
			endsAt: new Date(futureDate.getTime() + 7200000), // 2 hours later
			hostNames: 'John Doe, Jane Smith',
			specialInstructions: 'Bring snacks',
			entryCost: 5.0,
			minAttendees: 4,
			maxAttendees: 20,
			gameIds: ['game-1', 'game-2']
		};

		const result = createEventSchema.safeParse(validEvent);
		expect(result.success).toBe(true);
	});

	it('should reject event with past start date', () => {
		const invalidEvent = {
			name: 'Past Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: new Date('2020-01-01'),
			hostNames: 'Jane Doe'
		};

		const result = createEventSchema.safeParse(invalidEvent);
		expect(result.success).toBe(false);
	});

	it('should reject event name under 3 characters', () => {
		const invalidEvent = {
			name: 'AB',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			hostNames: 'Jane Doe'
		};

		const result = createEventSchema.safeParse(invalidEvent);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('name');
		}
	});

	it('should reject event with end time before start time', () => {
		const invalidEvent = {
			name: 'Invalid Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			endsAt: new Date(futureDate.getTime() - 3600000), // 1 hour before
			hostNames: 'Jane Doe'
		};

		const result = createEventSchema.safeParse(invalidEvent);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('endsAt');
		}
	});

	it('should reject event with maxAttendees less than minAttendees', () => {
		const invalidEvent = {
			name: 'Invalid Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			hostNames: 'Jane Doe',
			minAttendees: 10,
			maxAttendees: 5
		};

		const result = createEventSchema.safeParse(invalidEvent);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('maxAttendees');
		}
	});

	it('should reject negative entry cost', () => {
		const invalidEvent = {
			name: 'Invalid Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			hostNames: 'Jane Doe',
			entryCost: -5
		};

		const result = createEventSchema.safeParse(invalidEvent);
		expect(result.success).toBe(false);
	});

	it('should allow free events (no entry cost)', () => {
		const validEvent = {
			name: 'Free Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			hostNames: 'Jane Doe'
		};

		const result = createEventSchema.safeParse(validEvent);
		expect(result.success).toBe(true);
	});

	it('should allow unlimited capacity (no maxAttendees)', () => {
		const validEvent = {
			name: 'Open Event',
			venueName: 'Somewhere',
			venueAddress: '456 Oak Ave',
			startsAt: futureDate,
			hostNames: 'Jane Doe',
			minAttendees: 2
		};

		const result = createEventSchema.safeParse(validEvent);
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.maxAttendees).toBeUndefined();
		}
	});
});
