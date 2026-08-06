import { AnimeService } from '$lib/features/anime/services/anime.service';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const id = parseInt(params.id, 10);
	if (isNaN(id)) {
		throw error(400, 'Invalid Anime ID');
	}

	const anime = await AnimeService.getAnimeById(id);
	if (!anime) {
		throw error(404, 'Anime Not Found');
	}

	return {
		anime
	};
};