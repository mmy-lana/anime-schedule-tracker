export interface AnimeImageFormat {
	image_url: string;
	small_image_url: string;
	large_image_url: string;
}

export interface AnimeImages {
	jpg: AnimeImageFormat;
	webp?: AnimeImageFormat;
}

export interface AnimeGenre {
	mal_id: number;
	type: string;
	name: string;
	url: string;
}

export interface AnimeBroadcast {
	day: string | null;
	time: string | null;
	timezone: string | null;
	string: string | null;
}

export interface AnimeAiredPropDate {
	day: number | null;
	month: number | null;
	year: number | null;
}

export interface AnimeAired {
	from: string | null;
	to: string | null;
	prop?: {
		from: AnimeAiredPropDate;
		to: AnimeAiredPropDate;
	};
	string: string | null;
}

export interface Anime {
	mal_id: number;
	url: string;
	images: AnimeImages;
	title: string;
	title_english: string | null;
	title_japanese: string | null;
	type: string | null;
	source: string | null;
	episodes: number | null;
	status: string | null;
	airing: boolean;
	aired: AnimeAired;
	duration: string | null;
	rating: string | null;
	score: number | null;
	scored_by: number | null;
	rank: number | null;
	popularity: number | null;
	members: number | null;
	favorites: number | null;
	synopsis: string | null;
	season: string | null;
	year: number | null;
	broadcast: AnimeBroadcast;
	genres: AnimeGenre[];
	studios: { mal_id: number; name: string }[];
}

export interface Pagination {
	last_visible_page: number;
	has_next_page: boolean;
	current_page: number;
	items: {
		count: number;
		total: number;
		per_page: number;
	};
}

export interface AnimeApiResponse<T> {
	data: T;
	pagination?: Pagination;
}