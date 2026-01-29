import { fail, redirect } from '@sveltejs/kit';
import { superValidate, message } from 'sveltekit-superforms';
import { zod } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { loginSchema } from '$lib/schemas/auth.schema';
import { userService } from '$lib/server/services/user.service';
import { lucia } from '$lib/server/auth';
import { verifyPassword } from '$lib/server/auth/password';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		throw redirect(302, '/');
	}

	return {
		form: await superValidate(zod(loginSchema))
	};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await superValidate(request, zod(loginSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		const { email, password } = form.data;

		// Find user
		const user = await userService.findByEmail(email);
		if (!user) {
			return message(form, 'Invalid email or password', { status: 400 });
		}

		// Verify password
		const validPassword = await verifyPassword(user.passwordHash, password);
		if (!validPassword) {
			return message(form, 'Invalid email or password', { status: 400 });
		}

		// Create session
		const session = await lucia.createSession(user.id, {});
		const sessionCookie = lucia.createSessionCookie(session.id);

		cookies.set(sessionCookie.name, sessionCookie.value, {
			path: '.',
			...sessionCookie.attributes
		});

		throw redirect(302, '/');
	}
};
