import type { Anime } from '$lib/features/anime/types/anime.types';

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';

export const MOCK_ANIME_LIST: Anime[] = [
	{
		mal_id: 52991,
		url: 'https://myanimelist.net/anime/52991',
		images: {
			jpg: {
				image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg',
				small_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006t.jpg',
				large_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006l.jpg'
			}
		},
		title: "Frieren: Beyond Journey's End",
		title_english: "Frieren: Beyond Journey's End",
		title_japanese: '葬送のフリーレン',
		type: 'TV',
		source: 'Manga',
		episodes: 28,
		status: 'Finished Airing',
		airing: false,
		aired: { from: '2023-09-29T00:00:00+00:00', to: '2024-03-22T00:00:00+00:00', string: 'Sep 29, 2023 to Mar 22, 2024' },
		duration: '24 min per ep',
		rating: 'PG-13',
		score: 9.32,
		scored_by: 420000,
		rank: 1,
		popularity: 15,
		members: 850000,
		favorites: 45000,
		synopsis: "During their decade-long quest to defeat the Demon King, the members of the hero's party forge bonds through hardships and victories.",
		season: 'fall',
		year: 2023,
		broadcast: { day: 'Fridays', time: '23:00', timezone: 'Asia/Tokyo', string: 'Fridays at 23:00 (JST)' },
		genres: [{ mal_id: 2, type: 'anime', name: 'Adventure', url: '' }, { mal_id: 10, type: 'anime', name: 'Fantasy', url: '' }],
		studios: [{ mal_id: 11, name: 'Madhouse' }]
	},
	{
		mal_id: 5114,
		url: 'https://myanimelist.net/anime/5114',
		images: {
			jpg: {
				image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745.jpg',
				small_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745t.jpg',
				large_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745l.jpg'
			}
		},
		title: 'Fullmetal Alchemist: Brotherhood',
		title_english: 'Fullmetal Alchemist: Brotherhood',
		title_japanese: '鋼の錬金術師 FULLMETAL ALCHEMIST',
		type: 'TV',
		source: 'Manga',
		episodes: 64,
		status: 'Finished Airing',
		airing: false,
		aired: { from: '2009-04-05T00:00:00+00:00', to: '2010-07-04T00:00:00+00:00', string: 'Apr 5, 2009 to Jul 4, 2010' },
		duration: '24 min per ep',
		rating: 'R - 17+',
		score: 9.1,
		scored_by: 2100000,
		rank: 2,
		popularity: 3,
		members: 3300000,
		favorites: 220000,
		synopsis: 'After a horrific alchemy experiment goes wrong in the Elric household, brothers Edward and Alphonse are left in a catastrophic new reality.',
		season: 'spring',
		year: 2009,
		broadcast: { day: 'Sundays', time: '17:00', timezone: 'Asia/Tokyo', string: 'Sundays at 17:00 (JST)' },
		genres: [{ mal_id: 1, type: 'anime', name: 'Action', url: '' }, { mal_id: 10, type: 'anime', name: 'Fantasy', url: '' }],
		studios: [{ mal_id: 4, name: 'Bones' }]
	}
];

export async function fetchJikan<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
	const url = new URL(`${JIKAN_BASE_URL}${endpoint}`);
	if (params) {
		Object.entries(params).forEach(([key, value]) => {
			if (value) url.searchParams.append(key, value);
		});
	}

	try {
		const res = await fetch(url.toString(), {
			headers: { Accept: 'application/json' }
		});

		if (!res.ok) {
			throw new Error(`Jikan API Error ${res.status}`);
		}

		return (await res.json()) as T;
	} catch (error) {
		console.warn(`[Jikan API] Fallback triggered: ${error}`);
		throw error;
	}
}