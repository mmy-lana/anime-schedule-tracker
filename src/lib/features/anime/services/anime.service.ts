import { fetchJikan, MOCK_ANIME_LIST } from '$lib/server/api/jikan';
import {
	fetchMAL,
	transformMalNodeToAnime,
	type MalAnimeNode,
	type MalSearchResponse
} from '$lib/server/api/mal';
import type { Anime, AnimeApiResponse } from '$lib/features/anime/types/anime.types';

export type AiringSeason = 'winter' | 'spring' | 'summer' | 'fall';

/**
 * The season currently broadcasting in Japan (JST), derived from the wall
 * clock. Anime seasons start in January / April / July / October, so the
 * JST month maps to a season as 0-2 winter, 3-5 spring, 6-8 summer, 9-11
 * fall (BUG-003: replaces the hard-coded 2026/summer).
 */
export function currentAiringSeason(now: Date = new Date()): { year: number; season: AiringSeason } {
	const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
	const year = jst.getUTCFullYear();
	const month = jst.getUTCMonth();
	const season: AiringSeason = month < 3 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'fall';
	return { year, season };
}

export class AnimeService {
static async getAiringSeasonAnime(
		year: number = currentAiringSeason().year,
		season: string = currentAiringSeason().season,
		limit = 50
	): Promise<AnimeApiResponse<Anime[]>> {
		try {
			const malRes = await fetchMAL<MalSearchResponse>(`/anime/season/${year}/${season}`, {
				limit: String(limit),
				fields: 'id,title,main_picture,alternative_titles,mean,num_episodes,status,genres,start_season,broadcast,start_date'
			});

			const airingOnly = malRes.data
				.map((item) => transformMalNodeToAnime(item.node))
				.filter((a) => a.airing);

			return {
				data: airingOnly,
				pagination: {
					last_visible_page: 1,
					has_next_page: true,
					current_page: 1,
					items: { count: airingOnly.length, total: 100, per_page: limit }
				}
			};
		} catch {
			try {
				const jikanRes = await fetchJikan<AnimeApiResponse<Anime[]>>('/seasons/now', {
					limit: String(limit)
				});
				return {
					...jikanRes,
					data: jikanRes.data.filter((a) => a.airing)
				};
			} catch {
				return {
					data: MOCK_ANIME_LIST,
					pagination: {
						last_visible_page: 1,
						has_next_page: false,
						current_page: 1,
						items: { count: MOCK_ANIME_LIST.length, total: MOCK_ANIME_LIST.length, per_page: 20 }
					}
				};
			}
		}
	}

	static async searchAnime(query: string, page = 1): Promise<AnimeApiResponse<Anime[]>> {
		if (!query.trim()) return this.getAiringSeasonAnime();

		try {
			const malRes = await fetchMAL<MalSearchResponse>('/anime', {
				q: query,
				limit: '20',
				fields: 'id,title,main_picture,alternative_titles,mean,num_episodes,status,genres,start_season,broadcast,start_date'
			});

			const airingResults = malRes.data
				.map((item) => transformMalNodeToAnime(item.node))
				.filter((a) => a.airing);

			return {
				data: airingResults,
				pagination: {
					last_visible_page: 1,
					has_next_page: false,
					current_page: 1,
					items: { count: airingResults.length, total: airingResults.length, per_page: 20 }
				}
			};
		} catch {
			try {
				const jikanRes = await fetchJikan<AnimeApiResponse<Anime[]>>('/anime', {
					q: query,
					page: String(page),
					status: 'airing',
					sfw: 'true'
				});
				return jikanRes;
			} catch {
				const filtered = MOCK_ANIME_LIST.filter(
					(a) =>
						a.title.toLowerCase().includes(query.toLowerCase()) ||
						(a.title_english && a.title_english.toLowerCase().includes(query.toLowerCase()))
				);
				return {
					data: filtered,
					pagination: {
						last_visible_page: 1,
						has_next_page: false,
						current_page: 1,
						items: { count: filtered.length, total: filtered.length, per_page: 20 }
					}
				};
			}
		}
	}

	static async getAnimeById(id: number): Promise<Anime | null> {
		// MyAnimeList first: it is the source the season list is built from, so
		// every title the home page links to resolves here. Jikan only as a
		// second source — it is rate limited and was independently unavailable,
		// which made every card in the live list lead to a 404 detail page.
		try {
			const malRes = await fetchMAL<{ id: number; title: string }>(`/anime/${id}`, {
				fields:
					'id,title,main_picture,alternative_titles,mean,num_episodes,status,genres,start_season,broadcast,start_date,end_date,synopsis,media_type,source'
			});
			const anime = transformMalNodeToAnime(malRes as unknown as MalAnimeNode);
			if (anime?.mal_id) return anime;
		} catch {
			// fall through to Jikan
		}

		try {
			const res = await fetchJikan<{ data: Anime }>(`/anime/${id}`);
			if (res?.data) return res.data;
		} catch {
			// fall through to the bundled catalog
		}

		// Only an exact mock id may stand in for the upstream. Returning an
		// unrelated record here is what made /anime/[id] serve fabricated
		// pages with HTTP 200 (BUG-002); null keeps the route's 404 honest.
		return MOCK_ANIME_LIST.find((a) => a.mal_id === id) ?? null;
	}
}