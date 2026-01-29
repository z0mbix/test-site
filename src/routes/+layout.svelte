<script lang="ts">
	import '../app.css';
	import Header from '$lib/components/layout/Header.svelte';
	import Footer from '$lib/components/layout/Footer.svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		data: { user: { displayName: string; email: string } | null };
		children: Snippet;
	}

	let { data, children }: Props = $props();
</script>

<div class="flex min-h-screen flex-col">
	<Header user={data.user} />
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer />
</div>
