import { AnimeService } from '$lib/features/anime/services/anime.service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const seasonRes = await AnimeService.getAiringSeasonAnime(2026, 'summer', 50);
	return {
		animeList: seasonRes.data
	};
};