<script lang="ts">
	import type { Snippet } from 'svelte';
	import Navbar from '$lib/components/ui/organisms/Navbar.svelte';
	import Footer from '$lib/components/ui/organisms/Footer.svelte';
	import '../app.css';

	interface Props {
		children?: Snippet;
	}

	let { children }: Props = $props();
</script>

<div class="min-h-screen bg-zinc-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(236,72,153,0.12),rgba(255,255,255,0))] text-zinc-100 font-sans selection:bg-pink-500 selection:text-white flex flex-col justify-between relative overflow-x-hidden">
	<Navbar />

	<main class="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
		{#if children}
			{@render children()}
		{/if}
	</main>

	<Footer />
</div>