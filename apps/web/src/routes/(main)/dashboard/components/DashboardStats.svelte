<script lang="ts">
  import type { DashboardStore } from "../hooks/Dashboard.svelte";

  let { store }: { store: DashboardStore } = $props();
</script>

{#if store.loading}
  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    {#each [1, 2, 3, 4] as item (item)}
      <div
        class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 space-y-4 animate-pulse"
      >
        <div class="flex items-center justify-between">
          <div class="h-4 w-24 rounded bg-gray-200"></div>
          <div class="h-5 w-14 rounded-full bg-gray-100"></div>
        </div>
        <div class="flex items-baseline gap-2">
          <div class="h-9 w-12 rounded bg-gray-200"></div>
          <div class="h-3.5 w-20 rounded bg-gray-100"></div>
        </div>
      </div>
    {/each}
  </div>
{:else}
  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    <!-- Stat 1: Total Proyek -->
    <div
      class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 flex flex-col justify-between gap-4"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[13px] font-medium text-secondary-text">
          Total Proyek
        </span>
        <span
          class="bg-[#dce9ff] text-[#3525cd] text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
        >
          Aktif
        </span>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-[32px] font-bold tracking-tight text-primary-dark leading-10">
          {store.summary.totalProjects}
        </span>
        <span class="text-xs text-secondary-text">ruang kerja</span>
      </div>
    </div>

    <!-- Stat 2: Total Task -->
    <div
      class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 flex flex-col justify-between gap-4"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[13px] font-medium text-secondary-text">
          Total Task
        </span>
        <span
          class="bg-[#e5eeff] text-secondary-text text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
        >
          Total
        </span>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-[32px] font-bold tracking-tight text-primary-dark leading-10">
          {store.summary.totalTasks}
        </span>
        <span class="text-xs text-secondary-text">butir tugas</span>
      </div>
    </div>

    <!-- Stat 3: Dikerjakan -->
    <div
      class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 flex flex-col justify-between gap-4"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[13px] font-medium text-secondary-text">
          Dikerjakan
        </span>
        <span
          class="inline-flex items-center gap-1.5 bg-[#fffbeb] text-[#b45309] text-[11px] font-medium px-2.5 py-0.5 rounded-full"
        >
          <span class="size-1.5 rounded-full bg-[#f59e0b]"></span>
          <span>Fokus</span>
        </span>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-[32px] font-bold tracking-tight text-primary-dark leading-10">
          {store.summary.totalInProgressTasks}
        </span>
        <span class="text-xs font-medium text-[#b45309]">berlangsung</span>
      </div>
    </div>

    <!-- Stat 4: Selesai -->
    <div
      class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 flex flex-col justify-between gap-4"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-[13px] font-medium text-secondary-text">
          Selesai
        </span>
        <span
          class="inline-flex items-center gap-1.5 bg-[#ecfdf5] text-[#006c49] text-[11px] font-medium px-2.5 py-0.5 rounded-full"
        >
          <span class="size-1.5 rounded-full bg-[#006c49]"></span>
          <span>Mantap</span>
        </span>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-[32px] font-bold tracking-tight text-primary-dark leading-10">
          {store.summary.totalDoneTasks}
        </span>
        <span class="text-xs font-medium text-[#006c49]">
          {store.summary.completionTasks}% tercapai
        </span>
      </div>
    </div>
  </div>
{/if}
