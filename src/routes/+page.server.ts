import type { PageServerLoad } from './$types';
import { eventService } from '$lib/server/services/event.service';

export const load: PageServerLoad = async () => {
	const events = await eventService.findAll({
		status: 'published',
		fromDate: new Date(),
		limit: 6
	});

	return { events };
};
