import { fetchJikan, MOCK_ANIME_LIST } from '$lib/server/api/jikan';
import { AnimeService, currentAiringSeason } from '$lib/features/anime/services/anime.service';
import type { Anime, AnimeApiResponse } from '$lib/features/anime/types/anime.types';
import type { DayOfWeek, ScheduleDayGroup } from '$lib/features/schedule/types/schedule.types';

export const DAYS_OF_WEEK: { day: DayOfWeek; label: string; japaneseLabel: string }[] = [
	{ day: 'monday', label: 'Monday', japaneseLabel: '月曜日' },
	{ day: 'tuesday', label: 'Tuesday', japaneseLabel: '火曜日' },
	{ day: 'wednesday', label: 'Wednesday', japaneseLabel: '水曜日' },
	{ day: 'thursday', label: 'Thursday', japaneseLabel: '木曜日' },
	{ day: 'friday', label: 'Friday', japaneseLabel: '金曜日' },
	{ day: 'saturday', label: 'Saturday', japaneseLabel: '土曜日' },
	{ day: 'sunday', label: 'Sunday', japaneseLabel: '日曜日' }
];

export class ScheduleService {
	static async getScheduleByDay(day: DayOfWeek): Promise<Anime[]> {
		try {
			const res = await fetchJikan<AnimeApiResponse<Anime[]>>('/schedules', {
				filter: day,
				sfw: 'true'
			});
			return res.data;
		} catch {
			return MOCK_ANIME_LIST;
		}
	}

	static async getFullWeeklySchedule(): Promise<ScheduleDayGroup[]> {
		let animeList: Anime[] = [];
		try {
			const { year, season } = currentAiringSeason();
			const res = await AnimeService.getAiringSeasonAnime(year, season, 100);
			animeList = res.data;
		} catch {
			animeList = MOCK_ANIME_LIST;
		}

		// Bucket only by genuine broadcast metadata (BUG-004). Anything without
		// a real broadcast day goes to a visible TBA group instead of being
		// hashed into a fabricated weekday.
		const isOnDay = (anime: Anime, day: DayOfWeek): boolean => {
			const bDay = (anime.broadcast?.day || '').toLowerCase();
			const bStr = (anime.broadcast?.string || '').toLowerCase();
			return bDay.includes(day) || bStr.includes(day);
		};

		const scheduled = DAYS_OF_WEEK.map((item) => ({
			day: item.day,
			label: item.label,
			japaneseLabel: item.japaneseLabel,
			animeList: animeList.filter((anime) => isOnDay(anime, item.day))
		}));

		const scheduledIds = new Set(
			scheduled.flatMap((group) => group.animeList.map((anime) => anime.mal_id))
		);
		const tba = animeList.filter((anime) => !scheduledIds.has(anime.mal_id));

		const groups: ScheduleDayGroup[] = scheduled;
		if (tba.length > 0) {
			groups.push({ day: 'tba', label: 'TBA / Unscheduled', japaneseLabel: '未定', animeList: tba });
		}
		return groups;
	}
}