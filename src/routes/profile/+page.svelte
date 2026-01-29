<script lang="ts">
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { format } from 'date-fns';
	import type { Event, EventAttendance } from '$lib/server/db/schema';

	interface Props {
		data: {
			user: { id: string; displayName: string; email: string };
			hostedEvents: Event[];
			attendances: (EventAttendance & { event: Event })[];
		};
	}

	let { data }: Props = $props();

	function formatDate(date: Date): string {
		return format(new Date(date), 'MMM d, yyyy');
	}

	function getStatusBadge(status: string) {
		switch (status) {
			case 'published':
				return 'success';
			case 'draft':
				return 'warning';
			case 'cancelled':
				return 'danger';
			default:
				return 'default';
		}
	}
</script>

<svelte:head>
	<title>Profile - Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
	<div class="mb-8">
		<h1 class="text-3xl font-bold text-gray-900">Profile</h1>
		<p class="mt-2 text-gray-600">{data.user.email}</p>
	</div>

	<Card class="mb-8 p-6">
		<h2 class="mb-4 text-lg font-semibold text-gray-900">Account Information</h2>
		<dl class="space-y-4">
			<div>
				<dt class="text-sm font-medium text-gray-500">Display Name</dt>
				<dd class="mt-1 text-gray-900">{data.user.displayName}</dd>
			</div>
			<div>
				<dt class="text-sm font-medium text-gray-500">Email</dt>
				<dd class="mt-1 text-gray-900">{data.user.email}</dd>
			</div>
		</dl>
	</Card>

	<div class="grid gap-8 md:grid-cols-2">
		<Card class="p-6">
			<h2 class="mb-4 text-lg font-semibold text-gray-900">My Events</h2>
			{#if data.hostedEvents.length === 0}
				<p class="text-gray-600">You haven't hosted any events yet.</p>
				<a href="/events/new" class="mt-2 inline-block text-sm text-primary-600 hover:underline">
					Create your first event →
				</a>
			{:else}
				<ul class="space-y-3">
					{#each data.hostedEvents as event}
						<li>
							<a
								href="/events/{event.id}"
								class="block rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
							>
								<div class="flex items-start justify-between">
									<span class="font-medium text-gray-900">{event.name}</span>
									<Badge variant={getStatusBadge(event.status)}>{event.status}</Badge>
								</div>
								<span class="text-sm text-gray-500">{formatDate(event.startsAt)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Card>

		<Card class="p-6">
			<h2 class="mb-4 text-lg font-semibold text-gray-900">Registered Events</h2>
			{#if data.attendances.length === 0}
				<p class="text-gray-600">You haven't registered for any events yet.</p>
				<a href="/events" class="mt-2 inline-block text-sm text-primary-600 hover:underline">
					Browse events →
				</a>
			{:else}
				<ul class="space-y-3">
					{#each data.attendances as attendance}
						<li>
							<a
								href="/events/{attendance.event.id}"
								class="block rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
							>
								<div class="flex items-start justify-between">
									<span class="font-medium text-gray-900">{attendance.event.name}</span>
									<Badge
										variant={attendance.status === 'confirmed'
											? 'success'
											: attendance.status === 'waitlisted'
												? 'warning'
												: 'default'}
									>
										{attendance.status}
									</Badge>
								</div>
								<span class="text-sm text-gray-500">{formatDate(attendance.event.startsAt)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</Card>
	</div>
</div>
