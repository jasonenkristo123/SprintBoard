<script lang="ts">
  import { dndzone, type DndEvent } from "svelte-dnd-action";
  import { flip } from "svelte/animate";
  import {
    CheckCheck,
    CheckCircle2,
    CirclePlus,
    Clock,
    Ellipsis,
    Pencil,
    Plus,
    Trash2,
  } from "@lucide/svelte";
  import type { TasksStore } from "../hooks/Tasks.svelte";
  import type { Task, TaskPriority, TaskStatus } from "../types/TaskType";

  let { store, projectId }: { store: TasksStore; projectId: string } = $props();

  let todoItems = $state<Task[]>([]);
  let inProgressItems = $state<Task[]>([]);
  let doneItems = $state<Task[]>([]);
  let isDragging = $state(false);
  let openMenuId = $state<string | null>(null);

  const flipDurationMs = 200;

  const columns: {
    status: TaskStatus;
    title: string;
    dotClass: string;
    badgeClass: string;
  }[] = [
    {
      status: "todo",
      title: "To Do",
      dotClass: "bg-[#777587]",
      badgeClass: "bg-[#d3e4fe] text-[#464555]",
    },
    {
      status: "in_progress",
      title: "In Progress",
      dotClass: "bg-[#885500]",
      badgeClass: "bg-[#d3e4fe] text-[#464555]",
    },
    {
      status: "done",
      title: "Done",
      dotClass: "bg-[#006c49]",
      badgeClass: "bg-[#6cf8bb] text-[#00714d]",
    },
  ];

  const priorityMeta: Record<
    TaskPriority,
    { label: string; badgeClass: string; dotClass?: string }
  > = {
    high: {
      label: "Tinggi",
      badgeClass: "bg-[#ffddb8] text-[#2a1700]",
      dotClass: "bg-[#684000]",
    },
    medium: {
      label: "Medium",
      badgeClass: "bg-[#e5eeff] text-[#464555]",
    },
    low: {
      label: "Rendah",
      badgeClass: "bg-[#e5eeff] text-[#464555]",
    },
  };

  $effect(() => {
    const filtered = store.filteredTasks;
    if (isDragging) return;

    todoItems = filtered.filter((t) => t.status === "todo");
    inProgressItems = filtered.filter((t) => t.status === "in_progress");
    doneItems = filtered.filter((t) => t.status === "done");
  });

  function getColumnItems(status: TaskStatus): Task[] {
    if (status === "todo") return todoItems;
    if (status === "in_progress") return inProgressItems;
    return doneItems;
  }

  function setColumnItems(status: TaskStatus, items: Task[]) {
    if (status === "todo") todoItems = items;
    else if (status === "in_progress") inProgressItems = items;
    else doneItems = items;
  }

  function handleConsider(status: TaskStatus, e: CustomEvent<DndEvent<Task>>) {
    isDragging = true;
    setColumnItems(status, e.detail.items);
  }

  async function handleFinalize(
    status: TaskStatus,
    e: CustomEvent<DndEvent<Task>>,
  ) {
    const updatedItems = e.detail.items;
    setColumnItems(status, updatedItems);
    isDragging = false;

    const movedTask = updatedItems.find((task) => task.status !== status);
    if (movedTask) {
      await store.moveTaskStatus(projectId, movedTask.id, status);
    }
  }

  function toggleMenu(e: MouseEvent, taskId: string) {
    e.stopPropagation();
    openMenuId = openMenuId === taskId ? null : taskId;
  }

  function formatDueDate(dateStr: string | null): string {
    if (!dateStr) return "Tanpa tenggat";
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(parsed);
  }
</script>

<svelte:window onclick={() => (openMenuId = null)} />

{#if store.errorMsg}
  <div
    class="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600"
  >
    {store.errorMsg}
  </div>
{/if}

{#if store.loading}
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start mt-6">
    {#each columns as col (col.status)}
      <div class="bg-[#eff4ff] rounded-xl p-3 space-y-3 animate-pulse">
        <div class="flex items-center justify-between px-1 pt-1">
          <div class="h-5 w-28 rounded bg-blue-200/70"></div>
          <div class="size-5 rounded bg-blue-200/70"></div>
        </div>
        <div class="bg-white rounded-xl p-3.5 space-y-2.5">
          <div class="h-4 w-16 rounded-full bg-gray-200"></div>
          <div class="h-4 w-3/4 rounded bg-gray-200"></div>
          <div class="h-3.5 w-full rounded bg-gray-100"></div>
        </div>
        <div class="bg-white rounded-xl p-3.5 space-y-2.5">
          <div class="h-4 w-16 rounded-full bg-gray-200"></div>
          <div class="h-4 w-2/3 rounded bg-gray-200"></div>
          <div class="h-3.5 w-5/6 rounded bg-gray-100"></div>
        </div>
      </div>
    {/each}
  </div>
{:else}
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start mt-6">
    {#each columns as col (col.status)}
      {@const items = getColumnItems(col.status)}
      <section
        class="bg-[#eff4ff] rounded-xl p-3 flex flex-col gap-3 border border-black/5"
      >
        <!-- Column Header -->
        <div class="flex items-center justify-between px-1 pt-1">
          <div class="flex items-center gap-2">
            <span class={`size-2.5 rounded-full ${col.dotClass}`}></span>
            <h2
              class="text-base sm:text-[18px] font-semibold text-primary-dark tracking-tight"
            >
              {col.title}
            </h2>
            <span
              class={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${col.badgeClass}`}
            >
              {items.length}
            </span>
          </div>

          <button
            type="button"
            aria-label={`Tambah task di ${col.title}`}
            onclick={() => store.openCreateModal(col.status)}
            class="p-1 rounded-lg text-secondary-text hover:bg-white/70 hover:text-primary-dark transition-colors cursor-pointer"
          >
            <Plus size={18} />
          </button>
        </div>

        <!-- Kanban Cards Dropzone -->
        <div
          class="min-h-28 flex flex-col gap-2.5 rounded-xl"
          use:dndzone={{
            items,
            flipDurationMs,
            dropTargetStyle: {},
          }}
          onconsider={(e) => handleConsider(col.status, e)}
          onfinalize={(e) => handleFinalize(col.status, e)}
        >
          {#each items as task (task.id)}
            {@const pMeta = priorityMeta[task.priority]}
            <article
              animate:flip={{ duration: flipDurationMs }}
              class={`relative rounded-xl p-3.5 shadow-xs border border-black/5 flex flex-col gap-1.5 cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md ${
                col.status === "done" ? "bg-white/90" : "bg-white"
              }`}
            >
              <!-- Card Top Row: Badge & Menu -->
              <div class="flex items-start justify-between gap-2">
                {#if col.status === "done"}
                  <span
                    class="inline-flex items-center gap-1 bg-[#6cf8bb] text-[#00714d] px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                  >
                    <CheckCircle2 size={12} />
                    <span>Selesai</span>
                  </span>
                {:else}
                  <span
                    class={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${pMeta.badgeClass}`}
                  >
                    {#if pMeta.dotClass}
                      <span class={`size-1.5 rounded-full ${pMeta.dotClass}`}
                      ></span>
                    {/if}
                    <span>{pMeta.label}</span>
                  </span>
                {/if}

                <div class="flex items-center gap-1.5 shrink-0">
                  {#if col.status === "done"}
                    <CheckCheck size={15} class="text-[#00714d]" />
                  {/if}

                  <div class="relative">
                    <button
                      type="button"
                      aria-label="Opsi task"
                      onclick={(e) => toggleMenu(e, task.id)}
                      class="p-1 -mr-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-primary-dark transition-colors cursor-pointer"
                    >
                      <Ellipsis size={16} />
                    </button>

                    {#if openMenuId === task.id}
                      <div
                        class="absolute right-0 top-full mt-1 w-36 bg-white border border-black/10 rounded-xl shadow-lg py-1.5 z-30"
                      >
                        <button
                          type="button"
                          onclick={(e) => {
                            e.stopPropagation();
                            openMenuId = null;
                            store.openUpdateModal(task);
                          }}
                          class="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-primary-dark hover:bg-gray-50 cursor-pointer"
                        >
                          <Pencil size={14} />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          onclick={(e) => {
                            e.stopPropagation();
                            openMenuId = null;
                            store.openDeleteModal(task);
                          }}
                          class="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    {/if}
                  </div>
                </div>
              </div>

              <!-- Title & Description -->
              <h3
                class={`text-[13px] font-semibold text-primary-dark leading-[18px] ${
                  col.status === "done" ? "line-through text-secondary-text" : ""
                }`}
              >
                {task.title}
              </h3>

              {#if task.description}
                <p
                  class="text-xs text-secondary-text leading-4 line-clamp-2"
                >
                  {task.description}
                </p>
              {/if}

              <!-- Footer Metadata (only on non-done or when dueDate exists) -->
              {#if col.status !== "done"}
                <div class="flex items-center justify-between pt-2.5 mt-0.5">
                  <div
                    class="inline-flex items-center gap-1.5 text-xs text-[#777587]"
                  >
                    <Clock size={13} />
                    <span>{formatDueDate(task.dueDate)}</span>
                  </div>
                </div>
              {/if}
            </article>
          {/each}

          {#if items.length === 0}
            <div
              class="border border-dashed border-primary-blue/20 rounded-xl py-6 px-3 text-center text-xs text-secondary-text/80"
            >
              Seret task ke sini atau tambah baru
            </div>
          {/if}
        </div>

        <!-- Quick Inline Add Button -->
        <button
          type="button"
          onclick={() => store.openCreateModal(col.status)}
          class="w-full bg-[#e5eeff] hover:bg-[#dae6ff] text-secondary-text hover:text-primary-dark rounded-xl py-2.5 px-3 text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <CirclePlus size={15} />
          <span>+ Tambah task baru</span>
        </button>
      </section>
    {/each}
  </div>
{/if}
