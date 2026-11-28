import { describe, expect, it, vi, afterEach } from 'vitest';
import { AnimeService } from '../src/lib/features/anime/services/anime.service';
import { MOCK_ANIME_LIST } from '../src/lib/server/api/jikan';

/** Makes every upstream request fail, exercising the resilience branches. */
function failAllUpstreams() {
	vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('upstream down'))));
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('AnimeService fallbacks (BUG-001 / BUG-002 regressions)', () => {
	it('returns null for an unknown id instead of a mismatched mock', async () => {
		failAllUpstreams();
		await expect(AnimeService.getAnimeById(999999999)).resolves.toBeNull();
	});

	it('only an exact mock id may stand in for the upstream', async () => {
		failAllUpstreams();
		const fallback = await AnimeService.getAnimeById(MOCK_ANIME_LIST[0].mal_id);
		expect(fallback?.mal_id).toBe(MOCK_ANIME_LIST[0].mal_id);
	});

	it('the season catalog falls back to the bundled records — never an empty list', async () => {
		failAllUpstreams();
		const res = await AnimeService.getAiringSeasonAnime(2026, 'summer', 50);
		expect(res.data.length).toBeGreaterThan(0);
		expect(res.data.map((a) => a.mal_id).sort()).toEqual(
			MOCK_ANIME_LIST.map((a) => a.mal_id).sort()
		);
	});

	it('search falls back to mock title matching', async () => {
		failAllUpstreams();
		const res = await AnimeService.searchAnime('frieren', 1);
		expect(res.data.some((a) => a.title.includes('Frieren'))).toBe(true);

		const none = await AnimeService.searchAnime('zzz-no-such-title', 1);
		expect(none.data).toEqual([]);
	});
});

describe('AnimeService.getAnimeById source order (REG-002 regression)', () => {
	it('resolves a title from MyAnimeList when Jikan is unreachable', async () => {
		// The live season list is built from MAL; Jikan is a separate host that can
		// be down on its own, which left every card in that list pointing at a 404.
		const oks: string[] = [];
		vi.stubGlobal(
			'fetch',
			vi.fn((input: RequestInfo | URL) => {
				const url = String(input);
				oks.push(url);
				if (url.includes('api.myanimelist.net')) {
					return Promise.resolve(
						new Response(
							JSON.stringify({
								id: 61469,
								title: 'Steel Ball Run: JoJo no Kimyou na Bouken',
								status: 'currently_airing',
								num_episodes: 12,
								main_picture: { medium: 'https://cdn.example/m.jpg', large: 'https://cdn.example/l.jpg' },
								broadcast: { day_of_the_week: 'saturday', start_time: '23:30' },
								genres: [{ id: 1, name: 'Action' }]
							}),
							{ status: 200, headers: { 'content-type': 'application/json' } }
						)
					);
				}
				return Promise.reject(new Error('jikan down'));
			})
		);

		const anime = await AnimeService.getAnimeById(61469);
		expect(anime?.mal_id).toBe(61469);
		expect(anime?.title).toContain('Steel Ball Run');
		expect(anime?.broadcast.day).toBe('saturday');
		// The countdown target is a future instant, never the past series start.
		expect(new Date(anime!.aired.from as string).getTime()).toBeGreaterThan(Date.now());
		expect(oks.some((u) => u.includes('/v2/anime/61469'))).toBe(true);
	});

	it('falls back to Jikan when MyAnimeList is unreachable', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn((input: RequestInfo | URL) => {
				const url = String(input);
				if (url.includes('api.myanimelist.net')) return Promise.reject(new Error('mal down'));
				return Promise.resolve(
					new Response(JSON.stringify({ data: { ...MOCK_ANIME_LIST[0], mal_id: 424242 } }), {
						status: 200,
						headers: { 'content-type': 'application/json' }
					})
				);
			})
		);

		const anime = await AnimeService.getAnimeById(424242);
		expect(anime?.mal_id).toBe(424242);
	});
});
