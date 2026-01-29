import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { eventService } from '$lib/server/services/event.service';
import { attendanceService } from '$lib/server/services/attendance.service';

export const load: PageServerLoad = async ({ params, locals }) => {
	const event = await eventService.findByIdWithDetails(params.id);

	if (!event) {
		throw error(404, 'Event not found');
	}

	const isHost = locals.user ? await eventService.isHost(params.id, locals.user.id) : false;
	const isRegistered = locals.user
		? await attendanceService.isUserRegistered(params.id, locals.user.id)
		: false;

	return {
		event,
		isHost,
		isRegistered
	};
};
