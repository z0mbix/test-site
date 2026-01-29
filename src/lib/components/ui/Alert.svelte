<script lang="ts">
	import type { Snippet } from 'svelte';

	type Variant = 'success' | 'error' | 'warning' | 'info';

	interface Props {
		variant?: Variant;
		class?: string;
		children: Snippet;
	}

	let { variant = 'info', class: className = '', children }: Props = $props();

	const variants: Record<Variant, string> = {
		success: 'bg-green-50 text-green-800 border-green-200',
		error: 'bg-red-50 text-red-800 border-red-200',
		warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
		info: 'bg-blue-50 text-blue-800 border-blue-200'
	};
</script>

<div class="rounded-lg border p-4 {variants[variant]} {className}" role="alert">
	{@render children()}
</div>
