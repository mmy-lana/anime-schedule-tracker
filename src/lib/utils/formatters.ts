export interface TimeRemaining {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
	isAiringNow: boolean;
	hasAired: boolean;
}

/**
 * Calculates the exact upcoming broadcast date-time in UTC based on JST broadcast day/time.
 */
export function getNextAiringDate(
	dayOfWeek: string | null | undefined,
	timeJst: string | null | undefined,
	startDateStr?: string | null
): string {
	const now = new Date();
	const daysMap: Record<string, number> = {
		sunday: 0,
		monday: 1,
		tuesday: 2,
		wednesday: 3,
		thursday: 4,
		friday: 5,
		saturday: 6
	};

	let targetDay = dayOfWeek ? daysMap[dayOfWeek.toLowerCase()] : undefined;

	let hourJst = 23;
	let minuteJst = 0;
	if (timeJst && timeJst.includes(':')) {
		const [h, m] = timeJst.split(':').map((num) => parseInt(num, 10));
		if (!isNaN(h)) hourJst = h;
		if (!isNaN(m)) minuteJst = m;
	}

	if (targetDay === undefined && startDateStr) {
		const start = new Date(startDateStr);
		if (!isNaN(start.getTime())) {
			targetDay = start.getUTCDay();
		}
	}

	if (targetDay === undefined) {
		const tomorrow = new Date(now.getTime() + 86400000);
		return tomorrow.toISOString();
	}

	const nowJstMs = now.getTime() + 9 * 3600 * 1000;
	const nowJstDate = new Date(nowJstMs);
	const currentJstDay = nowJstDate.getUTCDay();

	let diffDays = targetDay - currentJstDay;
	if (diffDays < 0) {
		diffDays += 7;
	} else if (diffDays === 0) {
		const currentJstHour = nowJstDate.getUTCHours();
		const currentJstMinute = nowJstDate.getUTCMinutes();
		if (currentJstHour > hourJst || (currentJstHour === hourJst && currentJstMinute >= minuteJst)) {
			diffDays = 7;
		}
	}

	const nextJstYear = nowJstDate.getUTCFullYear();
	const nextJstMonth = nowJstDate.getUTCMonth();
	const nextJstDay = nowJstDate.getUTCDate() + diffDays;

	const targetJstUtcMs = Date.UTC(nextJstYear, nextJstMonth, nextJstDay, hourJst, minuteJst, 0) - 9 * 3600 * 1000;

	return new Date(targetJstUtcMs).toISOString();
}

/**
 * Calculates remaining time until a target ISO date string.
 */
export function getTimeRemaining(targetIsoDate: string | Date | null | undefined): TimeRemaining {
	if (!targetIsoDate) {
		return { days: 0, hours: 0, minutes: 0, seconds: 0, isAiringNow: false, hasAired: false };
	}

	const target = new Date(targetIsoDate).getTime();
	const now = Date.now();
	const diff = target - now;

	if (isNaN(target)) {
		return { days: 0, hours: 0, minutes: 0, seconds: 0, isAiringNow: false, hasAired: false };
	}

	if (diff <= 0 && diff >= -1800000) {
		return { days: 0, hours: 0, minutes: 0, seconds: 0, isAiringNow: true, hasAired: false };
	}

	if (diff < -1800000) {
		return { days: 0, hours: 0, minutes: 0, seconds: 0, isAiringNow: false, hasAired: true };
	}

	const days = Math.floor(diff / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
	const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diff % (1000 * 60)) / 1000);

	return { days, hours, minutes, seconds, isAiringNow: false, hasAired: false };
}

/**
 * Formats a countdown into a short human-readable string.
 */
export function formatCountdownString(targetIsoDate: string | Date | null | undefined): string {
	const remaining = getTimeRemaining(targetIsoDate);

	if (remaining.isAiringNow) return 'AIRING NOW';
	if (remaining.hasAired) return 'AIRED';

	const parts: string[] = [];
	if (remaining.days > 0) parts.push(`${remaining.days}d`);
	if (remaining.hours > 0 || remaining.days > 0) parts.push(`${String(remaining.hours).padStart(2, '0')}h`);
	parts.push(`${String(remaining.minutes).padStart(2, '0')}m`);
	if (remaining.days === 0 && remaining.hours === 0) {
		parts.push(`${String(remaining.seconds).padStart(2, '0')}s`);
	}

	return parts.join(' ');
}

/**
 * Formats ISO date to JST broadcast string.
 */
export function formatAirTimeJST(isoDateStr: string | null | undefined): string {
	if (!isoDateStr) return 'TBA';
	const date = new Date(isoDateStr);
	if (isNaN(date.getTime())) return 'TBA';

	return (
		new Intl.DateTimeFormat('en-US', {
			timeZone: 'Asia/Tokyo',
			weekday: 'short',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		}).format(date) + ' JST'
	);
}

/**
 * Formats ISO date to user's local time zone string.
 */
export function formatLocalAirTime(isoDateStr: string | null | undefined): string {
	if (!isoDateStr) return 'TBA';
	const date = new Date(isoDateStr);
	if (isNaN(date.getTime())) return 'TBA';

	return new Intl.DateTimeFormat(undefined, {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: true
	}).format(date);
}

/**
 * Formats episode numbers with zero-padding (e.g. EP 01).
 */
export function formatEpisodeNumber(ep: number | string | null | undefined): string {
	if (ep === null || ep === undefined) return 'EP ?';
	const num = typeof ep === 'string' ? parseInt(ep, 10) : ep;
	if (isNaN(num)) return `EP ${ep}`;
	return `EP ${String(num).padStart(2, '0')}`;
}

/**
 * Formats anime score ratings.
 */
export function formatScore(score: number | null | undefined): string {
	if (score === null || score === undefined || isNaN(score) || score === 0) return 'N/A';
	return score.toFixed(2);
}

/**
 * Formats member counts into compact notation (e.g. 1.2M).
 */
export function formatCompactNumber(num: number | null | undefined): string {
	if (num === null || num === undefined || isNaN(num)) return '0';
	return new Intl.NumberFormat('en-US', {
		notation: 'compact',
		maximumFractionDigits: 1
	}).format(num);
}