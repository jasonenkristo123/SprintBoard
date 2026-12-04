<script lang="ts">
  import { onMount } from "svelte";
  import { DashboardStore } from "./hooks/Dashboard.svelte";
  import DashboardHeader from "./components/DashboardHeader.svelte";
  import DashboardStats from "./components/DashboardStats.svelte";
  import DashboardActiveProjects from "./components/DashboardActiveProjects.svelte";
  import DashboardRecentTasks from "./components/DashboardRecentTasks.svelte";

  let { data } = $props();

  const store = new DashboardStore();

  onMount(() => {
    store.loadDashboard();
  });
</script>

<section
  class="w-full min-h-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-primary-background space-y-7"
>
  <DashboardHeader userName={data.user.name} />

  {#if store.errorMsg}
    <div
      class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600"
    >
      {store.errorMsg}
    </div>
  {/if}

  <DashboardStats {store} />
  <DashboardActiveProjects {store} />
  <DashboardRecentTasks {store} />
</section>
