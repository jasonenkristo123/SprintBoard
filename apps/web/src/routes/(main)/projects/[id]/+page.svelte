<script lang="ts">
  import { onMount } from "svelte";
  import { ProjectsStore } from "./../hooks/Projects.svelte.ts";
  import TaskHeader from "./components/TaskHeader.svelte";
  import { page } from "$app/state";
  import TaskContent from "./components/TaskContent.svelte";


  const store = new ProjectsStore();
  onMount(async() => {
    if (page.params.id) {
        await store.getProjectById(page.params.id)
    }
  })
</script>

<section class="w-full overflow-x-clip px-3 py-2 bg-primary-background min-h-screen">
  <TaskHeader {store} />
  <TaskContent />
</section>
