import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eventService } from '$lib/server/services/event.service';
import { attendanceService } from '$lib/server/services/attendance.service';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(302, '/auth/login');
	}

	const [hostedEvents, attendances] = await Promise.all([
		eventService.findByHost(locals.user.id),
		attendanceService.getByUser(locals.user.id)
	]);

	return {
		hostedEvents,
		attendances
	};
};
