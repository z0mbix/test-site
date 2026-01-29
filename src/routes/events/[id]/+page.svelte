<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import { format } from 'date-fns';
	import type { EventWithDetails } from '$lib/server/services/event.service';

	interface Props {
		data: {
			event: EventWithDetails;
			isRegistered: boolean;
			isHost: boolean;
			user: { id: string; displayName: string; email: string } | null;
		};
		form: { message?: string } | null;
	}

	let { data, form }: Props = $props();

	function formatDate(date: Date): string {
		return format(new Date(date), 'EEEE, MMMM d, yyyy');
	}

	function formatTime(date: Date): string {
		return format(new Date(date), 'h:mm a');
	}

	const spotsRemaining = data.event.maxAttendees
		? data.event.maxAttendees - data.event.attendeeCount
		: null;
</script>

<svelte:head>
	<title>{data.event.name} - Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
	{#if form?.message}
		<Alert variant="error" class="mb-6">{form.message}</Alert>
	{/if}

	<Card class="overflow-hidden">
		<div class="border-b border-gray-200 bg-gray-50 px-6 py-4">
			<div class="flex items-start justify-between">
				<div>
					<h1 class="text-2xl font-bold text-gray-900">{data.event.name}</h1>
					<p class="mt-1 text-sm text-gray-600">Hosted by {data.event.hostNames}</p>
				</div>
				<div class="flex items-center gap-2">
					{#if data.event.status === 'draft'}
						<Badge variant="warning">Draft</Badge>
					{:else if data.event.status === 'cancelled'}
						<Badge variant="danger">Cancelled</Badge>
					{:else if data.event.entryCost}
						<Badge variant="info">${data.event.entryCost}</Badge>
					{:else}
						<Badge variant="success">Free</Badge>
					{/if}
				</div>
			</div>
		</div>

		<div class="p-6">
			<div class="grid gap-8 md:grid-cols-3">
				<div class="md:col-span-2 space-y-6">
					{#if data.event.description}
						<div>
							<h2 class="text-lg font-semibold text-gray-900">About this Event</h2>
							<p class="mt-2 whitespace-pre-wrap text-gray-600">{data.event.description}</p>
						</div>
					{/if}

					{#if data.event.games.length > 0}
						<div>
							<h2 class="text-lg font-semibold text-gray-900">Games</h2>
							<div class="mt-2 flex flex-wrap gap-2">
								{#each data.event.games as game}
									<Badge>
										{game.name} ({game.minPlayers}-{game.maxPlayers} players)
									</Badge>
								{/each}
							</div>
						</div>
					{/if}

					{#if data.event.specialInstructions}
						<div>
							<h2 class="text-lg font-semibold text-gray-900">Special Instructions</h2>
							<p class="mt-2 text-gray-600">{data.event.specialInstructions}</p>
						</div>
					{/if}
				</div>

				<div class="space-y-6">
					<div class="rounded-lg border border-gray-200 p-4">
						<h3 class="font-semibold text-gray-900">Date & Time</h3>
						<p class="mt-1 text-sm text-gray-600">{formatDate(data.event.startsAt)}</p>
						<p class="text-sm text-gray-600">
							{formatTime(data.event.startsAt)}
							{#if data.event.endsAt}
								- {formatTime(data.event.endsAt)}
							{/if}
						</p>
					</div>

					<div class="rounded-lg border border-gray-200 p-4">
						<h3 class="font-semibold text-gray-900">Location</h3>
						<p class="mt-1 text-sm text-gray-600">{data.event.venueName}</p>
						<p class="text-sm text-gray-500">{data.event.venueAddress}</p>
					</div>

					<div class="rounded-lg border border-gray-200 p-4">
						<h3 class="font-semibold text-gray-900">Attendees</h3>
						<p class="mt-1 text-sm text-gray-600">
							{data.event.attendeeCount}
							{#if data.event.maxAttendees}
								/ {data.event.maxAttendees}
							{/if}
							registered
						</p>
						{#if spotsRemaining !== null && spotsRemaining > 0}
							<p class="text-sm text-green-600">{spotsRemaining} spots remaining</p>
						{:else if spotsRemaining === 0}
							<p class="text-sm text-red-600">Event is full</p>
						{/if}
					</div>

					{#if data.event.status === 'published'}
						{#if data.isHost}
							<a href="/events/{data.event.id}/edit" class="block">
								<Button class="w-full" variant="secondary">Edit Event</Button>
							</a>
						{:else if data.user}
							{#if data.isRegistered}
								<form method="POST" action="/events/{data.event.id}/attend?/cancel">
									<Button type="submit" class="w-full" variant="danger">
										Cancel Registration
									</Button>
								</form>
							{:else if spotsRemaining === null || spotsRemaining > 0}
								<form method="POST" action="/events/{data.event.id}/attend?/register">
									<Button type="submit" class="w-full">Register for Event</Button>
								</form>
							{:else}
								<Button class="w-full" disabled>Event is Full</Button>
							{/if}
						{:else}
							<a href="/auth/login" class="block">
								<Button class="w-full">Login to Register</Button>
							</a>
						{/if}
					{/if}
				</div>
			</div>
		</div>
	</Card>
</div>
