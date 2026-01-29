import { z } from 'zod';

// Base object schema without refinements
const eventBaseSchema = z.object({
	name: z
		.string()
		.min(3, 'Event name must be at least 3 characters')
		.max(100, 'Event name must be at most 100 characters'),
	description: z.string().max(2000, 'Description must be at most 2000 characters').optional(),
	venueName: z
		.string()
		.min(1, 'Venue name is required')
		.max(200, 'Venue name must be at most 200 characters'),
	venueAddress: z
		.string()
		.min(1, 'Venue address is required')
		.max(500, 'Venue address must be at most 500 characters'),
	startsAt: z.coerce.date().refine((date) => date > new Date(), {
		message: 'Event must start in the future'
	}),
	endsAt: z.coerce.date().optional(),
	hostNames: z.string().min(1, 'Host name is required'),
	specialInstructions: z
		.string()
		.max(1000, 'Special instructions must be at most 1000 characters')
		.optional(),
	entryCost: z.coerce.number().min(0, 'Entry cost cannot be negative').optional(),
	entryCostCurrency: z.string().length(3).default('USD'),
	minAttendees: z.coerce.number().min(1, 'Minimum attendees must be at least 1').default(2),
	maxAttendees: z.coerce.number().min(1, 'Maximum attendees must be at least 1').optional(),
	gameIds: z.array(z.string()).default([])
});

export const createEventSchema = eventBaseSchema
	.refine(
		(data) => {
			if (data.endsAt && data.startsAt) {
				return data.endsAt > data.startsAt;
			}
			return true;
		},
		{
			message: 'End time must be after start time',
			path: ['endsAt']
		}
	)
	.refine(
		(data) => {
			if (data.maxAttendees && data.minAttendees) {
				return data.maxAttendees >= data.minAttendees;
			}
			return true;
		},
		{
			message: 'Maximum attendees must be greater than or equal to minimum attendees',
			path: ['maxAttendees']
		}
	);

// For updates, create a separate schema that allows all fields to be optional
export const updateEventSchema = z
	.object({
		name: z
			.string()
			.min(3, 'Event name must be at least 3 characters')
			.max(100, 'Event name must be at most 100 characters')
			.optional(),
		description: z.string().max(2000, 'Description must be at most 2000 characters').optional(),
		venueName: z.string().max(200, 'Venue name must be at most 200 characters').optional(),
		venueAddress: z.string().max(500, 'Venue address must be at most 500 characters').optional(),
		hostNames: z.string().optional(),
		specialInstructions: z
			.string()
			.max(1000, 'Special instructions must be at most 1000 characters')
			.optional(),
		entryCost: z.coerce.number().min(0, 'Entry cost cannot be negative').optional(),
		entryCostCurrency: z.string().length(3).optional(),
		minAttendees: z.coerce.number().min(1, 'Minimum attendees must be at least 1').optional(),
		maxAttendees: z.coerce.number().min(1, 'Maximum attendees must be at least 1').optional(),
		gameIds: z.array(z.string()).optional(),
		status: z.enum(['draft', 'published', 'cancelled', 'completed']).optional()
	})
	.refine(
		(data) => {
			if (data.maxAttendees && data.minAttendees) {
				return data.maxAttendees >= data.minAttendees;
			}
			return true;
		},
		{
			message: 'Maximum attendees must be greater than or equal to minimum attendees',
			path: ['maxAttendees']
		}
	);

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
