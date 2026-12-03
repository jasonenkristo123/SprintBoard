<script lang="ts">
  import {
    ArrowLeft,
    Check,
    ChevronDown,
    CircleDot,
    Plus,
    SlidersHorizontal,
  } from "@lucide/svelte";
  import type { ProjectsStore } from "../../hooks/Projects.svelte";
  import type { Project } from "../../types/ProjectType";
  import type { TasksStore } from "../hooks/Tasks.svelte";
  import type { TaskPriority } from "../types/TaskType";

  let {
    projectStore,
    taskStore,
  }: { projectStore: ProjectsStore; taskStore: TasksStore } = $props();

  let isFilterOpen = $state(false);

  const projectStatusMeta: Record<
    Project["status"],
    { label: string; badgeClass: string; dotClass: string }
  > = {
    active: {
      label: "Sedang Aktif",
      badgeClass: "bg-[#e2dfff] text-[#3323cc]",
      dotClass: "bg-[#3525cd]",
    },
    completed: {
      label: "Selesai",
      badgeClass: "bg-emerald-100 text-emerald-800",
      dotClass: "bg-emerald-600",
    },
    archived: {
      label: "Diarsipkan",
      badgeClass: "bg-gray-100 text-gray-600",
      dotClass: "bg-gray-400",
    },
  };

  const priorityFilterOptions: {
    value: TaskPriority | "all";
    label: string;
  }[] = [
    { value: "all", label: "Semua Prioritas" },
    { value: "high", label: "Tinggi" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Rendah" },
  ];

  let activeFilterLabel = $derived(
    priorityFilterOptions.find((opt) => opt.value === taskStore.priorityFilter)
      ?.label ?? "Filter",
  );

  let currentProjectStatus = $derived(
    projectStore.projectDetail
      ? projectStatusMeta[projectStore.projectDetail.status]
      : projectStatusMeta.active,
  );
</script>

<svelte:window onclick={() => (isFilterOpen = false)} />

<header class="w-full space-y-4">
  <!-- Breadcrumb & Back Link -->
  <div class="flex flex-wrap items-center justify-between gap-3">
    <a
      href="/projects"
      class="inline-flex items-center gap-1.5 text-[13px] font-medium text-secondary-text hover:text-primary-dark transition-colors"
    >
      <ArrowLeft size={14} />
      <span>Kembali ke Proyek</span>
    </a>

    <div
      class="inline-flex items-center gap-2 bg-secondary-primary px-3 py-1 rounded-full"
    >
      <span class="size-2 rounded-full bg-[#006c49]"></span>
      <span class="text-[11px] font-semibold text-secondary-text">
        {projectStore.projectDetail?.category || "Sprint Aktif"}
      </span>
    </div>
  </div>

  <!-- Main Project Header Box -->
  <div
    class="bg-white rounded-xl p-5 sm:p-6 shadow-xs border border-black/5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
  >
    {#if projectStore.loading}
      <div class="space-y-2.5 flex-1 animate-pulse">
        <div class="flex items-center gap-2.5">
          <div class="h-7 w-56 rounded-lg bg-gray-200"></div>
          <div class="h-5 w-24 rounded-full bg-gray-100"></div>
        </div>
        <div class="h-4 w-full max-w-xl rounded bg-gray-100"></div>
      </div>
    {:else}
      <div class="space-y-1.5 max-w-2xl">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1
            class="text-xl sm:text-2xl font-semibold tracking-tight text-primary-dark"
          >
            {projectStore.projectDetail?.name ?? "Proyek Tidak Ditemukan"}
          </h1>
          {#if projectStore.projectDetail}
            <span
              class={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold ${currentProjectStatus.badgeClass}`}
            >
              <span
                class={`size-1.5 rounded-full ${currentProjectStatus.dotClass}`}
              ></span>
              {currentProjectStatus.label}
            </span>
          {/if}
        </div>
        <p class="text-sm text-secondary-text leading-relaxed">
          {projectStore.projectDetail?.description ||
            "Kelola dan pantau progres setiap task dalam proyek ini."}
        </p>
      </div>
    {/if}

    <div class="flex flex-wrap items-center gap-2.5 shrink-0">
      <!-- Filter Priority Dropdown -->
      <div class="relative">
        <button
          type="button"
          onclick={(e) => {
            e.stopPropagation();
            isFilterOpen = !isFilterOpen;
          }}
          class="inline-flex items-center gap-2 bg-[#e5eeff] hover:bg-[#dae6ff] text-primary-dark px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
        >
          <SlidersHorizontal size={14} />
          <span>
            {taskStore.priorityFilter === "all" ? "Filter" : activeFilterLabel}
          </span>
          <ChevronDown
            size={14}
            class={`transition-transform duration-200 ${
              isFilterOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {#if isFilterOpen}
          <div
            class="absolute right-0 top-full mt-1.5 w-44 bg-white border border-black/10 rounded-xl shadow-lg p-1.5 z-30"
          >
            {#each priorityFilterOptions as opt (opt.value)}
              <button
                type="button"
                onclick={(e) => {
                  e.stopPropagation();
                  taskStore.priorityFilter = opt.value;
                  isFilterOpen = false;
                }}
                class={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  taskStore.priorityFilter === opt.value
                    ? "bg-secondary-primary text-primary-blue"
                    : "text-primary-dark hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {#if taskStore.priorityFilter === opt.value}
                  <Check size={14} class="text-primary-blue shrink-0" />
                {/if}
              </button>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Primary Tambah Task CTA -->
      <button
        type="button"
        onclick={() => taskStore.openCreateModal("todo")}
        class="inline-flex items-center gap-1.5 bg-primary-blue hover:bg-primary-blue/90 text-white px-4 py-2 rounded-lg text-[13px] font-medium shadow-xs transition-colors cursor-pointer"
      >
        <Plus size={16} />
        <span>Tambah Task</span>
      </button>
    </div>
  </div>

  <!-- Progress Meter Strip -->
  <div
    class="bg-white rounded-xl px-5 sm:px-6 py-3.5 shadow-xs border border-black/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
  >
    <div class="flex items-center gap-3">
      <div
        class="size-8 rounded-lg bg-[#e2dfff] text-[#3525cd] flex items-center justify-center shrink-0"
      >
        <CircleDot size={17} />
      </div>
      <div>
        <p class="text-[13px] font-semibold text-primary-dark leading-tight">
          Progres Keseluruhan
        </p>
        <p class="text-xs text-secondary-text mt-0.5">
          {taskStore.progressPercent}% tercapai ({taskStore.doneTasks} dari{" "}
          {taskStore.totalTasks} task selesai)
        </p>
      </div>
    </div>

    <div class="w-full sm:w-72 lg:w-80 flex items-center gap-3">
      <div
        class="bg-[#e5eeff] h-2.5 rounded-full overflow-hidden flex-1"
        role="progressbar"
        aria-valuenow={taskStore.progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          class="bg-[#3525cd] h-full rounded-full transition-all duration-300"
          style={`width: ${taskStore.progressPercent}%`}
        ></div>
      </div>
      <span
        class="text-[11px] font-bold text-primary-dark w-9 text-right shrink-0"
      >
        {taskStore.progressPercent}%
      </span>
    </div>
  </div>
</header>
