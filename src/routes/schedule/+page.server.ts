import { ScheduleService } from '$lib/features/schedule/services/schedule.service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const scheduleGroups = await ScheduleService.getFullWeeklySchedule();
	return {
		scheduleGroups
	};
};