import { error, fail, redirect } from '@sveltejs/kit';
import { superValidate, message } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { updateEventSchema } from '$lib/schemas/event.schema';
import { eventService } from '$lib/server/services/event.service';
import { gameService } from '$lib/server/services/game.service';
import { db } from '$lib/server/db';
import { eventGames } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) {
		throw redirect(302, '/auth/login');
	}

	const event = await eventService.findById(params.id);
	if (!event) {
		throw error(404, 'Event not found');
	}

	if (event.hostId !== locals.user.id) {
		throw error(403, 'You are not authorized to edit this event');
	}

	const [games, eventGameRows] = await Promise.all([
		gameService.findAll(),
		db.select().from(eventGames).where(eq(eventGames.eventId, params.id))
	]);

	const form = await superValidate(
		{
			name: event.name,
			description: event.description ?? undefined,
			venueName: event.venueName,
			venueAddress: event.venueAddress,
			hostNames: event.hostNames,
			specialInstructions: event.specialInstructions ?? undefined,
			entryCost: event.entryCost ?? undefined,
			minAttendees: event.minAttendees ?? 2,
			maxAttendees: event.maxAttendees ?? undefined,
			status: event.status as 'draft' | 'published' | 'cancelled' | 'completed',
			gameIds: eventGameRows.map((eg) => eg.gameId)
		},
		zod(updateEventSchema)
	);

	return {
		form,
		event,
		games,
		eventGameIds: eventGameRows.map((eg) => eg.gameId)
	};
};

export const actions: Actions = {
	update: async ({ params, request, locals }) => {
		if (!locals.user) {
			throw redirect(302, '/auth/login');
		}

		const event = await eventService.findById(params.id);
		if (!event || event.hostId !== locals.user.id) {
			throw error(403, 'You are not authorized to edit this event');
		}

		const formData = await request.formData();
		const form = await superValidate(formData, zod(updateEventSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			await eventService.update(params.id, form.data);
			throw redirect(302, `/events/${params.id}`);
		} catch (err) {
			if (err instanceof Response) throw err;
			return message(form, 'Failed to update event. Please try again.', { status: 500 });
		}
	},

	delete: async ({ params, locals }) => {
		if (!locals.user) {
			throw redirect(302, '/auth/login');
		}

		const event = await eventService.findById(params.id);
		if (!event || event.hostId !== locals.user.id) {
			throw error(403, 'You are not authorized to delete this event');
		}

		await eventService.delete(params.id);
		throw redirect(302, '/events');
	}
};
