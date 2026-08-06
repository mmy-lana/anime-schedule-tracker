import { fetchJikan, MOCK_ANIME_LIST } from '$lib/server/api/jikan';
import { fetchMAL, transformMalNodeToAnime, type MalSearchResponse } from '$lib/server/api/mal';
import type { Anime, AnimeApiResponse } from '$lib/features/anime/types/anime.types';

export class AnimeService {
static async getAiringSeasonAnime(year = 2026, season = 'summer', limit = 50): Promise<AnimeApiResponse<Anime[]>> {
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
					data: MOCK_ANIME_LIST.filter((a) => a.airing),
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
						a.airing &&
						(a.title.toLowerCase().includes(query.toLowerCase()) ||
							(a.title_english && a.title_english.toLowerCase().includes(query.toLowerCase())))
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
		try {
			const res = await fetchJikan<{ data: Anime }>(`/anime/${id}`);
			return res.data;
		} catch {
			return MOCK_ANIME_LIST.find((a) => a.mal_id === id) || MOCK_ANIME_LIST[0];
		}
	}
}