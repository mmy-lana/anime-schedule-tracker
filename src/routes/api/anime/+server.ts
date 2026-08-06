import { json } from '@sveltejs/kit';
import { AnimeService } from '$lib/features/anime/services/anime.service';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const q = url.searchParams.get('q') || '';
	const page = parseInt(url.searchParams.get('page') || '1', 10);

	const res = await AnimeService.searchAnime(q, page);
	return json(res);
};