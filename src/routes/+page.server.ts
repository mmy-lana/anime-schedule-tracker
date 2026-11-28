import { AnimeService, currentAiringSeason } from '$lib/features/anime/services/anime.service';
import { MOCK_ANIME_LIST } from '$lib/server/api/jikan';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const { year, season } = currentAiringSeason();
	const seasonRes = await AnimeService.getAiringSeasonAnime(year, season, 50);
	return {
		animeList: seasonRes.data,
		// Distinct degraded-state copy for the UI (BUG-001): this notice is set
		// exactly when the catalog came from the bundled fallback rather than
		// live upstream data.
		degraded:
			seasonRes.data.length > 0 &&
			seasonRes.data.every((a) => MOCK_ANIME_LIST.some((mock) => mock.mal_id === a.mal_id))
	};
};