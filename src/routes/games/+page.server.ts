import { fail } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { createGameSchema } from '$lib/schemas/game.schema';
import { gameService } from '$lib/server/services/game.service';

export const load: PageServerLoad = async () => {
	const [games, form] = await Promise.all([
		gameService.findAll(),
		superValidate(zod(createGameSchema))
	]);

	return { games, form };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: 'You must be logged in to add games' });
		}

		const form = await superValidate(request, zod(createGameSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		await gameService.create(form.data);

		return { form };
	}
};
