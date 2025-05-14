<script lang="ts">
	import Icon from '$lib/components/Icon.svelte';
</script>

<div class="h-lvh bg-gradient-to-b from-[#282727] to-black text-center px-5 py-10">
	<div class="text-white bg-red flex justify-between">
		<p class=" basis-1/4"><img src="/netflix.png" alt="app-icon" class="h-6 w-6" /></p>
		<p class="font-medium text-sm/5 basis-1/2">WEBSITE'S NAME</p>
		<div class="flex gap-4 justify-end ml-auto basis-1/4">
			<Icon kind="search" />
			<Icon kind="info" />
		</div>
	</div>
	<p class="font-medium text-base/5 text-[#FFFFFF66] mt-7 mb-8 mx-10 text-center">
		Explore the Latest Hits on Your Favorite OTT
		<!-- Explore all the Recent Movies now in all OOT’s -->
	</p>
	<!-- background: linear-gradient(360deg, #940000 0%, #282727 100%); -->

	<!-- <div
		class="w-[158px] h-[142px] rounded-[20px] border bg-gradient-to-b from-[#ffffff33] to-[#99999933]
"
	></div> -->
	<div
		class="grid grid-cols-[repeat(auto-fit,_minmax(158px,158px))] justify-center items-center gap-6"
	>
		{#each { length: 8 } as i}
			<div class="w-[158px] h-[142px] rounded-[20px] relative p-8 cursor-pointer">
				<div
					class="absolute -inset-px bg-gradient-to-b from-[#ffffff33] to-[#99999933] rounded-[20px]"
					aria-hidden="true"
				></div>
				<div
					class="absolute inset-0 rounded-[20px] bg-gradient-to-b from-[#ffffff33] to-[#99999933]"
					aria-hidden="true"
				></div>
				<!-- <div class=" text-white">Nice border around me!</div> -->
				<img src="/apple-logo.png" alt="hey" class="top-0 w-[82px] h-[82px]" />
			</div>
		{/each}
	</div>

	<!-- <div
		class="grid grid-cols-[repeat(auto-fit,_minmax(158px,158px))] justify-center items-center gap-6"
	>
		{#each [1, 2, 3, 4, 5, 6] as i}
			<div class="w-[158px] h-[142px] rounded-[20px] relative p-8">
				<div
					class="absolute -inset-px bg-gradient-to-b from-[#ffffff33] to-[#99999933] rounded-[20px]"
					aria-hidden="true"
				></div>
				<div
					class="absolute inset-0 rounded-[20px] bg-gradient-to-b from-[#ffffff33] to-[#99999933]"
					aria-hidden="true"
				></div>
				---<div class=" text-white">Nice border around me!</div>
				<img src="/apple-logo.png" alt="hey" class="top-0 w-[82px] h-[82px]" />
			</div>
		{/each}
	</div> -->
</div>
<div>testtt formating</div>

<style>
	/* .gradient-border {
		width: 300px;
		height: 200px;
		padding: 20px;
		border: 10px solid transparent; Set the width of the border 
		border-image: linear-gradient(to right, red, yellow, green, blue); Apply gradient 
		 border-image-slice: 24px; 
		background-color: transparent; Set the background color inside the element 
	/* }     */
</style>
