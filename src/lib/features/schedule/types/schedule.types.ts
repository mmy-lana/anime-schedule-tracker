import type { Anime } from '$lib/features/anime/types/anime.types';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface ScheduleDayGroup {
	day: DayOfWeek | 'tba';
	label: string;
	japaneseLabel: string;
	animeList: Anime[];
}