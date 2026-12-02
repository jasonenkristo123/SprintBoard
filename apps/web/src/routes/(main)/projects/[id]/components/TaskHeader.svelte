<script lang="ts">
  import { ArrowLeft, Plus } from "@lucide/svelte";
  import type { ProjectsStore } from "../../hooks/Projects.svelte";
  let { store }: { store: ProjectsStore } = $props();
</script>

<section class="w-full px-4">
  {#if store.loading}
    <h1>Loading...</h1>
  {:else if store.projectDetail?.name}
    <div class="flex items-center">
      <ArrowLeft size={18} />
      <a href="/projects"> Kembali ke Proyek </a>
    </div>
    <div
      class="w-full px-4 py-4 bg-white flex justify-between items-center rounded-lg mt-6"
    >
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-lg sm:text-xl lg:text-2xl">
            {store.projectDetail?.name}
          </h1>
          <div class="bg-blue-500 px-2 py-0.5 text-white rounded-full">
            <p class=" text-xs lg:text-sm">{store.projectDetail?.status}</p>
          </div>
        </div>
        <div>
          {store.projectDetail?.description}
        </div>
      </div>
      <div>
        <button
          class="flex items-center gap-2 bg-primary-blue text-white px-3 py-2 rounded-md"
        >
          <Plus />
          Tambah Task
        </button>
      </div>
    </div>
  {/if}
</section>
