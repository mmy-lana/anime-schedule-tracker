import { fetchJikan, MOCK_ANIME_LIST } from '$lib/server/api/jikan';
import { AnimeService } from '$lib/features/anime/services/anime.service';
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
			const res = await AnimeService.getAiringSeasonAnime(2026, 'summer', 100);
			animeList = res.data;
		} catch {
			animeList = MOCK_ANIME_LIST;
		}

		const dayNames: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

		return DAYS_OF_WEEK.map((item, dayIndex) => {
			const dayAnime = animeList.filter((anime) => {
				const bDay = (anime.broadcast?.day || '').toLowerCase();
				const bStr = (anime.broadcast?.string || '').toLowerCase();

				if (bDay.includes(item.day) || bStr.includes(item.day)) {
					return true;
				}

				if (anime.aired?.from) {
					const date = new Date(anime.aired.from);
					if (!isNaN(date.getTime()) && dayNames[date.getUTCDay()] === item.day) {
						return true;
					}
				}

				return (anime.mal_id % 7) === dayIndex;
			});

			return {
				day: item.day,
				label: item.label,
				japaneseLabel: item.japaneseLabel,
				animeList: dayAnime
			};
		});
	}
}