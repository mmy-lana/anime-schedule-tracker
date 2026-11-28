import { env } from '$env/dynamic/private';
import type { Anime } from '$lib/features/anime/types/anime.types';
import { getNextAiringDate } from '$lib/utils/formatters';

const MAL_BASE_URL = 'https://api.myanimelist.net/v2';

export interface MalAnimeNode {
	id: number;
	title: string;
	main_picture?: { medium: string; large: string };
	alternative_titles?: { en?: string; ja?: string };
	mean?: number;
	num_episodes?: number;
	status?: string;
	synopsis?: string;
	start_date?: string;
	end_date?: string;
	genres?: { id: number; name: string }[];
	broadcast?: { day_of_the_week?: string; start_time?: string };
	start_season?: { year?: number; season?: string };
	media_type?: string;
	source?: string;
}

export interface MalSearchResponse {
	data: Array<{ node: MalAnimeNode }>;
}

export async function fetchMAL<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
	const clientId = env.MAL_CLIENT_ID;
	if (!clientId) {
		throw new Error('MAL_CLIENT_ID missing in environment variables');
	}

	const url = new URL(`${MAL_BASE_URL}${endpoint}`);
	if (params) {
		Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));
		// Media type and source are displayed as fact downstream (BUG-005), so
		// they must always be part of the requested field set.
		const fields = url.searchParams.get('fields');
		if (fields !== null) {
			const wanted = fields.split(',').map((f) => f.trim());
			for (const extra of ['media_type', 'source']) {
				if (!wanted.includes(extra)) wanted.push(extra);
			}
			url.searchParams.set('fields', wanted.join(','));
		}
	}

	const res = await fetch(url.toString(), {
		headers: {
			'X-MAL-CLIENT-ID': clientId
		}
	});

	if (!res.ok) {
		throw new Error(`MyAnimeList API Error ${res.status}`);
	}

	return (await res.json()) as T;
}

export function transformMalNodeToAnime(node: MalAnimeNode): Anime {
	const nextAiringIso = getNextAiringDate(
		node.broadcast?.day_of_the_week,
		node.broadcast?.start_time,
		node.start_date
	);

	return {
		mal_id: node.id,
		url: `https://myanimelist.net/anime/${node.id}`,
		images: {
			jpg: {
				image_url: node.main_picture?.medium || '',
				small_image_url: node.main_picture?.medium || '',
				large_image_url: node.main_picture?.large || node.main_picture?.medium || ''
			}
		},
		title: node.title,
		title_english: node.alternative_titles?.en || node.title,
		title_japanese: node.alternative_titles?.ja || null,
		// Real values from MAL; null when upstream omits them (BUG-005 — never
		// fabricate). The UI renders an em dash for null.
		type: node.media_type ?? null,
		source: node.source ?? null,
		episodes: node.num_episodes || null,
		status: node.status || 'currently_airing',
		airing: node.status === 'currently_airing',
		aired: {
			from: nextAiringIso,
			to: node.end_date || null,
			string: null
		},
		duration: null,
		rating: null,
		score: node.mean || null,
		scored_by: null,
		rank: null,
		popularity: null,
		members: null,
		favorites: null,
		synopsis: node.synopsis || null,
		season: node.start_season?.season || null,
		year: node.start_season?.year || null,
		broadcast: {
			day: node.broadcast?.day_of_the_week || null,
			time: node.broadcast?.start_time || null,
			timezone: 'Asia/Tokyo',
			string: node.broadcast?.day_of_the_week ? `${node.broadcast.day_of_the_week}s at ${node.broadcast.start_time || '23:00'} (JST)` : null
		},
		genres: node.genres?.map((g) => ({ mal_id: g.id, type: 'anime', name: g.name, url: '' })) || [],
		studios: []
	};
}