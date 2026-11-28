<script lang="ts">
	import { Calendar } from 'lucide-svelte';
	import type { PageData } from './$types';
	import ScheduleCalendar from '$lib/features/schedule/components/ScheduleCalendar.svelte';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Weekly Airing Schedule | AnimePulse</title>
	<meta name="description" content="Track currently airing anime by season, browse the weekly broadcast calendar, and keep a personal watchlist with live episode countdowns." />
	<link rel="canonical" href="https://anime-schedule-tracker-gold.vercel.app/schedule" />
</svelte:head>

<div class="flex flex-col gap-8">
	<div class="flex flex-col gap-2">
		<div class="flex items-center gap-2 text-pink-500 font-mono text-xs uppercase font-bold tracking-widest">
			<Calendar class="w-4 h-4" />
			<span>BROADCAST SCHEDULE</span>
		</div>
		<h1 class="text-3xl sm:text-4xl font-black text-white font-mono uppercase tracking-wide">
			Weekly Airing Calendar
		</h1>
		<p class="text-zinc-400 text-sm max-w-xl">
			Track broadcast release times organized by Japanese Standard Time (JST) days.
		</p>
	</div>

	<ScheduleCalendar scheduleGroups={data.scheduleGroups} />
</div>