<script>
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import { Toaster } from 'svelte-sonner';
</script>

<div class="relative min-h-screen bg-[#0b0b10] text-white">
	<div
		class="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_14%_10%,rgba(232,161,69,0.22)_0%,transparent_34%),radial-gradient(circle_at_85%_16%,rgba(94,154,255,0.18)_0%,transparent_36%),radial-gradient(circle_at_50%_100%,rgba(255,88,130,0.14)_0%,transparent_40%),linear-gradient(160deg,#12121a_0%,#0f1016_46%,#08090d_100%)]"
	></div>

	<Header />

	<div class="pt-[60px]">
		<slot />
	</div>
</div>
<Toaster richColors position="bottom-right" />
