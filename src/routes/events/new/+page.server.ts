import { fail, redirect } from '@sveltejs/kit';
import { superValidate, message } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { createEventSchema } from '$lib/schemas/event.schema';
import { eventService } from '$lib/server/services/event.service';
import { gameService } from '$lib/server/services/game.service';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(302, '/auth/login');
	}

	const [form, games] = await Promise.all([
		superValidate(zod(createEventSchema)),
		gameService.findAll()
	]);

	return { form, games };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			throw redirect(302, '/auth/login');
		}

		const formData = await request.formData();
		const form = await superValidate(formData, zod(createEventSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			const event = await eventService.create(locals.user.id, form.data);

			// Check if user wants to publish directly
			const status = formData.get('status');
			if (status === 'published') {
				await eventService.update(event.id, { status: 'published' });
			}

			throw redirect(302, `/events/${event.id}`);
		} catch (err) {
			if (err instanceof Response) throw err;
			return message(form, 'Failed to create event. Please try again.', { status: 500 });
		}
	}
};
