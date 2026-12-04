<script lang="ts">
  import {
    Calendar,
    Check,
    CheckCheck,
    Clock,
    ListFilter,
  } from "@lucide/svelte";
  import type { DashboardStore } from "../hooks/Dashboard.svelte";
  import type { TaskStatus } from "../../projects/[id]/types/TaskType";

  let { store }: { store: DashboardStore } = $props();

  const statusBadgeMeta: Record<
    TaskStatus,
    { label: string; badgeClass: string; dotClass: string }
  > = {
    in_progress: {
      label: "Dikerjakan",
      badgeClass: "bg-[#fffbeb] text-[#b45309]",
      dotClass: "bg-[#f59e0b]",
    },
    todo: {
      label: "To Do",
      badgeClass: "bg-[#eff4ff] text-secondary-text",
      dotClass: "bg-[#777587]",
    },
    done: {
      label: "Selesai",
      badgeClass: "bg-[#ecfdf5] text-[#006c49]",
      dotClass: "bg-[#006c49]",
    },
  };

  function formatDueDate(dateStr: string | null): string {
    if (!dateStr) return "Tanpa tenggat";
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(parsed);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round(
      (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diffDays === 0) return "Hari ini";
    if (diffDays === 1) return "Besok";

    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(parsed);
  }
</script>

<section class="space-y-3">
  <div class="flex items-center justify-between gap-3">
    <div class="flex items-baseline gap-2.5">
      <h2 class="text-lg font-semibold text-primary-dark tracking-tight">
        Task Terbaru
      </h2>
      <span class="text-xs text-secondary-text">Fokus harian</span>
    </div>

    <button
      type="button"
      onclick={() => store.toggleSortMode()}
      class="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-text hover:text-primary-dark px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
    >
      <ListFilter size={14} />
      <span>
        {store.sortMode === "newest" ? "Urutkan: Terbaru" : "Urutkan: Tenggat"}
      </span>
    </button>
  </div>

  {#if store.loading}
    <div
      class="bg-white rounded-2xl shadow-xs border border-black/5 divide-y divide-black/5"
    >
      {#each [1, 2, 3, 4] as item (item)}
        <div class="p-4 flex items-center justify-between gap-4 animate-pulse">
          <div class="flex items-center gap-3.5 flex-1">
            <div class="size-5 rounded-md bg-gray-200"></div>
            <div class="space-y-1.5 flex-1">
              <div class="h-4 w-56 rounded bg-gray-200"></div>
              <div class="h-3 w-32 rounded bg-gray-100"></div>
            </div>
          </div>
          <div class="h-5 w-24 rounded-full bg-gray-100"></div>
        </div>
      {/each}
    </div>
  {:else if store.sortedRecentTasks.length === 0}
    <div
      class="bg-white rounded-2xl border border-dashed border-black/15 p-8 text-center text-sm text-secondary-text"
    >
      Belum ada task di proyek Anda. Buka salah satu proyek untuk menambahkan
      task!
    </div>
  {:else}
    <div
      class="bg-white rounded-2xl shadow-xs border border-black/5 divide-y divide-black/5 overflow-hidden"
    >
      {#each store.sortedRecentTasks as task (task.id)}
        {@const badge = statusBadgeMeta[task.status]}
        {@const isDone = task.status === "done"}
        <div
          class="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-primary-background/50 transition-colors"
        >
          <div class="flex items-start sm:items-center gap-3.5 min-w-0">
            <button
              type="button"
              aria-label={isDone
                ? `Tandai ${task.title} belum selesai`
                : `Tandai ${task.title} selesai`}
              onclick={() => store.toggleTaskDone(task)}
              class={`size-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-colors cursor-pointer ${
                isDone
                  ? "bg-[#006c49] text-white"
                  : "bg-[#eff4ff] border border-black/10 hover:border-primary-blue"
              }`}
            >
              {#if isDone}
                <Check size={13} strokeWidth={3} />
              {/if}
            </button>

            <a href={`/projects/${task.projectId}`} class="min-w-0 group">
              <p
                class={`text-sm font-medium truncate transition-colors ${
                  isDone
                    ? "line-through text-secondary-text"
                    : "text-primary-dark group-hover:text-primary-blue"
                }`}
              >
                {task.title}
              </p>
              <p class="text-xs text-secondary-text truncate">
                {task.projectName}
              </p>
            </a>
          </div>

          <div
            class="flex items-center justify-between sm:justify-end gap-4 pl-8 sm:pl-0 shrink-0"
          >
            <span
              class={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${badge.badgeClass}`}
            >
              <span class={`size-1.5 rounded-full ${badge.dotClass}`}></span>
              <span>{badge.label}</span>
            </span>

            {#if isDone}
              <span
                class="inline-flex items-center gap-1 text-xs font-medium text-[#006c49] w-24 justify-end"
              >
                <CheckCheck size={14} />
                <span>Tuntas</span>
              </span>
            {:else if task.status === "in_progress"}
              <span
                class="inline-flex items-center gap-1 text-xs font-medium text-[#b45309] w-24 justify-end"
              >
                <Clock size={13} />
                <span>{formatDueDate(task.dueDate)}</span>
              </span>
            {:else}
              <span
                class="inline-flex items-center gap-1 text-xs text-secondary-text w-24 justify-end"
              >
                <Calendar size={13} />
                <span>{formatDueDate(task.dueDate)}</span>
              </span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>
