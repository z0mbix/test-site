<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { format } from 'date-fns';
	import type { Event } from '$lib/server/db/schema';

	interface Props {
		data: {
			events: Event[];
			user: { displayName: string; email: string } | null;
		};
	}

	let { data }: Props = $props();

	function formatDate(date: Date): string {
		return format(new Date(date), 'EEE, MMM d, yyyy');
	}

	function formatTime(date: Date): string {
		return format(new Date(date), 'h:mm a');
	}
</script>

<svelte:head>
	<title>Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
	<div class="mb-12 text-center">
		<h1 class="text-4xl font-bold text-gray-900">Find Your Next Game Night</h1>
		<p class="mt-4 text-lg text-gray-600">
			Discover board game events in your area, meet fellow gamers, and have fun!
		</p>
		{#if !data.user}
			<div class="mt-8 flex justify-center gap-4">
				<a href="/auth/register">
					<Button size="lg">Get Started</Button>
				</a>
				<a href="/events">
					<Button variant="secondary" size="lg">Browse Events</Button>
				</a>
			</div>
		{:else}
			<div class="mt-8">
				<a href="/events/new">
					<Button size="lg">Create an Event</Button>
				</a>
			</div>
		{/if}
	</div>

	<section>
		<div class="mb-6 flex items-center justify-between">
			<h2 class="text-2xl font-bold text-gray-900">Upcoming Events</h2>
			<a href="/events" class="text-sm font-medium text-primary-600 hover:text-primary-500">
				View all →
			</a>
		</div>

		{#if data.events.length === 0}
			<Card class="p-12 text-center">
				<p class="text-gray-600">No upcoming events yet. Be the first to create one!</p>
				{#if data.user}
					<a href="/events/new" class="mt-4 inline-block">
						<Button>Create Event</Button>
					</a>
				{/if}
			</Card>
		{:else}
			<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each data.events as event}
					<a href="/events/{event.id}" class="block">
						<Card class="h-full p-6 transition-shadow hover:shadow-md">
							<div class="mb-4 flex items-start justify-between">
								<h3 class="text-lg font-semibold text-gray-900">{event.name}</h3>
								{#if event.entryCost}
									<Badge variant="info">${event.entryCost}</Badge>
								{:else}
									<Badge variant="success">Free</Badge>
								{/if}
							</div>

							<div class="space-y-2 text-sm text-gray-600">
								<div class="flex items-center gap-2">
									<svg
										class="h-4 w-4"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
										/>
									</svg>
									<span>{formatDate(event.startsAt)} at {formatTime(event.startsAt)}</span>
								</div>
								<div class="flex items-center gap-2">
									<svg
										class="h-4 w-4"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
										/>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
										/>
									</svg>
									<span>{event.venueName}</span>
								</div>
								<div class="flex items-center gap-2">
									<svg
										class="h-4 w-4"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
										/>
									</svg>
									<span>Hosted by {event.hostNames}</span>
								</div>
							</div>

							{#if event.description}
								<p class="mt-4 line-clamp-2 text-sm text-gray-600">
									{event.description}
								</p>
							{/if}
						</Card>
					</a>
				{/each}
			</div>
		{/if}
	</section>
</div>
