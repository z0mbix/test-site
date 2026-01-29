import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { attendanceService } from '$lib/server/services/attendance.service';

export const actions: Actions = {
	register: async ({ params, locals }) => {
		if (!locals.user) {
			throw redirect(302, '/auth/login');
		}

		const result = await attendanceService.register(params.id, locals.user.id);

		if (!result.success) {
			return fail(400, { message: result.error });
		}

		throw redirect(302, `/events/${params.id}`);
	},

	cancel: async ({ params, locals }) => {
		if (!locals.user) {
			throw redirect(302, '/auth/login');
		}

		const result = await attendanceService.cancel(params.id, locals.user.id);

		if (!result.success) {
			return fail(400, { message: result.error });
		}

		throw redirect(302, `/events/${params.id}`);
	}
};
