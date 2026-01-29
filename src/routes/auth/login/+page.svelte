<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	interface Props {
		data: {
			form: import('sveltekit-superforms').SuperValidated<
				import('$lib/schemas/auth.schema').LoginInput
			>;
		};
	}

	let { data }: Props = $props();

	const { form, errors, enhance, delayed, message } = superForm(data.form);
</script>

<svelte:head>
	<title>Login - Board Game Events</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
	<Card class="w-full max-w-md p-8">
		<div class="mb-8 text-center">
			<h1 class="text-2xl font-bold text-gray-900">Welcome back</h1>
			<p class="mt-2 text-sm text-gray-600">Sign in to your account</p>
		</div>

		{#if $message}
			<Alert variant="error" class="mb-6">{$message}</Alert>
		{/if}

		<form method="POST" use:enhance class="space-y-6">
			<Input
				label="Email"
				name="email"
				type="email"
				autocomplete="email"
				bind:value={$form.email}
				error={$errors.email?.[0]}
				required
			/>

			<Input
				label="Password"
				name="password"
				type="password"
				autocomplete="current-password"
				bind:value={$form.password}
				error={$errors.password?.[0]}
				required
			/>

			<Button type="submit" class="w-full" loading={$delayed}>Sign In</Button>
		</form>

		<p class="mt-6 text-center text-sm text-gray-600">
			Don't have an account?
			<a href="/auth/register" class="font-medium text-primary-600 hover:text-primary-500"
				>Sign up</a
			>
		</p>
	</Card>
</div>
