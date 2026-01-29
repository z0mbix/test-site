<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';

	interface Props {
		user: { displayName: string; email: string } | null;
	}

	let { user }: Props = $props();
</script>

<header class="border-b border-gray-200 bg-white">
	<nav class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="flex h-16 items-center justify-between">
			<div class="flex items-center gap-8">
				<a href="/" class="text-xl font-bold text-primary-600">Board Game Events</a>
				<div class="hidden md:flex md:gap-6">
					<a href="/events" class="text-sm font-medium text-gray-600 hover:text-gray-900">Events</a>
					<a href="/games" class="text-sm font-medium text-gray-600 hover:text-gray-900">Games</a>
				</div>
			</div>

			<div class="flex items-center gap-4">
				{#if user}
					<span class="hidden text-sm text-gray-600 sm:block">{user.displayName}</span>
					<a href="/events/new">
						<Button size="sm">Create Event</Button>
					</a>
					<a href="/profile" class="text-sm font-medium text-gray-600 hover:text-gray-900">
						Profile
					</a>
					<form action="/auth/logout" method="POST">
						<Button type="submit" variant="ghost" size="sm">Logout</Button>
					</form>
				{:else}
					<a href="/auth/login">
						<Button variant="ghost" size="sm">Login</Button>
					</a>
					<a href="/auth/register">
						<Button size="sm">Sign Up</Button>
					</a>
				{/if}
			</div>
		</div>
	</nav>
</header>
