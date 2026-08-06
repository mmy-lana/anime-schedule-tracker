<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Clock, Radio } from 'lucide-svelte';
	import { getTimeRemaining, type TimeRemaining } from '$lib/utils/formatters';

	interface Props {
		targetIsoDate: string;
		title?: string;
	}

	let { targetIsoDate, title }: Props = $props();

	let tick = $state(0);
	let timer: ReturnType<typeof setInterval>;

	onMount(() => {
		timer = setInterval(() => {
			tick += 1;
		}, 1000);
	});

	onDestroy(() => {
		if (timer) clearInterval(timer);
	});

	let remaining = $derived.by<TimeRemaining>(() => {
		tick;
		return getTimeRemaining(targetIsoDate);
	});
</script>

<div class="rounded-2xl bg-gradient-to-r from-pink-950/40 via-purple-950/40 to-cyan-950/40 border border-pink-500/30 p-4 sm:p-6 backdrop-blur-md shadow-[0_0_20px_rgba(236,72,153,0.15)] flex flex-col md:flex-row items-center justify-between gap-4">
	<div class="flex items-center gap-3">
		<div class="p-3 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-400">
			<Clock class="w-6 h-6 animate-spin-slow" />
		</div>
		<div>
			<div class="flex items-center gap-2">
				<Radio class="w-4 h-4 text-rose-500 animate-pulse" />
				<span class="text-xs font-mono font-bold text-pink-400 uppercase tracking-widest">NEXT EPISODE COUNTDOWN</span>
			</div>
			{#if title}
				<h3 class="text-lg font-bold text-white mt-0.5">{title}</h3>
			{/if}
		</div>
	</div>

	{#if remaining.isAiringNow}
		<div class="px-6 py-3 rounded-xl bg-rose-600 text-white font-black text-lg animate-pulse tracking-widest shadow-[0_0_20px_rgba(225,29,72,0.6)]">
			AIRING NOW LIVE
		</div>
	{:else if remaining.hasAired}
		<div class="px-6 py-3 rounded-xl bg-zinc-800 text-zinc-400 font-bold text-sm tracking-wider">
			EPISODE AIRED
		</div>
	{:else}
		<div class="flex items-center gap-2 sm:gap-3 font-mono">
			<div class="flex flex-col items-center bg-zinc-900/90 border border-pink-500/30 rounded-xl p-2 sm:p-3 min-w-[60px]">
				<span class="text-xl sm:text-2xl font-black text-white">{String(remaining.days).padStart(2, '0')}</span>
				<span class="text-[10px] text-zinc-400 font-bold uppercase">Days</span>
			</div>
			<span class="text-pink-500 font-bold text-xl">:</span>
			<div class="flex flex-col items-center bg-zinc-900/90 border border-pink-500/30 rounded-xl p-2 sm:p-3 min-w-[60px]">
				<span class="text-xl sm:text-2xl font-black text-white">{String(remaining.hours).padStart(2, '0')}</span>
				<span class="text-[10px] text-zinc-400 font-bold uppercase">Hours</span>
			</div>
			<span class="text-pink-500 font-bold text-xl">:</span>
			<div class="flex flex-col items-center bg-zinc-900/90 border border-pink-500/30 rounded-xl p-2 sm:p-3 min-w-[60px]">
				<span class="text-xl sm:text-2xl font-black text-white">{String(remaining.minutes).padStart(2, '0')}</span>
				<span class="text-[10px] text-zinc-400 font-bold uppercase">Mins</span>
			</div>
			<span class="text-pink-500 font-bold text-xl">:</span>
			<div class="flex flex-col items-center bg-zinc-900/90 border border-pink-500/30 rounded-xl p-2 sm:p-3 min-w-[60px]">
				<span class="text-xl sm:text-2xl font-black text-pink-400">{String(remaining.seconds).padStart(2, '0')}</span>
				<span class="text-[10px] text-pink-400 font-bold uppercase">Secs</span>
			</div>
		</div>
	{/if}
</div>