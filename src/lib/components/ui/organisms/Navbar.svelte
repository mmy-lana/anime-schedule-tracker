<script lang="ts">
	import { Tv, Calendar, Heart, Sparkles, Menu, X } from 'lucide-svelte';
	import { page } from '$app/stores';
	import { cn } from '$lib/utils/cn';
	import { watchlistStore } from '$lib/features/watchlist/stores/watchlist.svelte';

	let isMobileOpen = $state(false);
	let menuButton = $state<HTMLButtonElement | null>(null);

	// A11Y-003: Escape closes the drawer and focus returns to the toggle.
	function closeMenu(): void {
		isMobileOpen = false;
		menuButton?.focus();
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		if (e.key === 'Escape' && isMobileOpen) closeMenu();
	}

	const navLinks = [
		{ href: '/', label: 'Explore', icon: Sparkles },
		{ href: '/schedule', label: 'Schedule', icon: Calendar },
		{ href: '/watchlist', label: 'Watchlist', icon: Heart }
	];
</script>

<svelte:window onkeydown={handleWindowKeydown} />
<header class="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
		<a href="/" class="flex items-center gap-2.5 group">
			<div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(236,72,153,0.5)] group-hover:scale-105 transition-transform duration-200">
				<Tv class="w-5 h-5" />
			</div>
			<div class="flex flex-col">
				<span class="font-black tracking-wider text-base bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent uppercase font-mono">
					ANIME<span class="text-pink-500">PULSE</span>
				</span>
				<span class="text-[9px] tracking-widest text-zinc-400 uppercase -mt-1 font-mono">SCHEDULE & AIRING</span>
			</div>
		</a>

		<nav class="hidden md:flex items-center gap-1 bg-zinc-900/60 p-1 rounded-xl border border-zinc-800/80">
			{#each navLinks as link}
				{@const Icon = link.icon}
				{@const isActive = $page.url.pathname === link.href}
				<a
					href={link.href}
					class={cn(
						'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
						isActive
							? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold shadow-[0_0_12px_rgba(236,72,153,0.4)]'
							: 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
					)}
				>
					<Icon class="w-4 h-4" />
					<span>{link.label}</span>
					{#if link.href === '/watchlist' && watchlistStore.items.length > 0}
						<span class="ml-1 px-1.5 py-0.2 bg-pink-500 text-white text-[10px] font-black rounded-full">
							{watchlistStore.items.length}
						</span>
					{/if}
				</a>
			{/each}
		</nav>

		<button
			type="button"
			bind:this={menuButton}
			onclick={() => (isMobileOpen = !isMobileOpen)}
			onkeydown={(e) => e.key === 'Escape' && isMobileOpen && closeMenu()}
			class="md:hidden p-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800"
			aria-label="Toggle menu"
			aria-expanded={isMobileOpen}
			aria-controls="mobile-drawer"
		>
			{#if isMobileOpen}
				<X class="w-5 h-5" />
			{:else}
				<Menu class="w-5 h-5" />
			{/if}
		</button>
	</div>

	{#if isMobileOpen}
		<div id="mobile-drawer" class="md:hidden border-t border-zinc-800 bg-zinc-950/95 p-4 flex flex-col gap-2">
			{#each navLinks as link}
				{@const Icon = link.icon}
				{@const isActive = $page.url.pathname === link.href}
				<a
					href={link.href}
					onclick={() => closeMenu()}
					class={cn(
						'flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors',
						isActive
							? 'bg-pink-500/20 text-pink-400 font-bold border border-pink-500/40'
							: 'text-zinc-300 hover:bg-zinc-900'
					)}
				>
					<div class="flex items-center gap-2.5">
						<Icon class="w-4 h-4" />
						<span>{link.label}</span>
					</div>
					{#if link.href === '/watchlist' && watchlistStore.items.length > 0}
						<span class="px-2 py-0.5 bg-pink-500 text-white text-xs font-bold rounded-full">
							{watchlistStore.items.length}
						</span>
					{/if}
				</a>
			{/each}
		</div>
	{/if}
</header>