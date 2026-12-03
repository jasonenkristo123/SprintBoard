<script lang="ts">
  import { Check, ChevronDown, X } from "@lucide/svelte";
  import type { TasksStore } from "../hooks/Tasks.svelte";
  import type { TaskPriority } from "../types/TaskType";

  let { store, projectId }: { store: TasksStore; projectId: string } = $props();

  let title = $state("");
  let description = $state("");
  let priority = $state<TaskPriority>("medium");
  let dueDate = $state("");
  let isPriorityOpen = $state(false);

  const priorityOptions: {
    value: TaskPriority;
    label: string;
    dotClass: string;
  }[] = [
    { value: "low", label: "Rendah", dotClass: "bg-gray-400" },
    { value: "medium", label: "Medium", dotClass: "bg-blue-500" },
    { value: "high", label: "Tinggi", dotClass: "bg-amber-500" },
  ];

  let selectedPriorityOption = $derived(
    priorityOptions.find((opt) => opt.value === priority) ?? priorityOptions[1],
  );

  function closeModal() {
    isPriorityOpen = false;
    store.closeCreateModal();
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    const ok = await store.addTask(
      projectId,
      {
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate || undefined,
      },
      store.createDefaultStatus,
    );

    if (ok) {
      title = "";
      description = "";
      priority = "medium";
      dueDate = "";
      closeModal();
    }
  }
</script>

<svelte:window onclick={() => (isPriorityOpen = false)} />

{#if store.isCreateModalOpen}
  <div
    class="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
    role="presentation"
    onclick={(e) => {
      if (e.target === e.currentTarget) closeModal();
    }}
  >
    <div
      class="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-xl my-auto"
    >
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-primary-dark">Tambah Task Baru</h2>
        <button
          type="button"
          aria-label="Tutup modal"
          onclick={closeModal}
          class="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <form onsubmit={handleSubmit} class="space-y-4">
        <div>
          <label
            for="create-task-title"
            class="block text-sm font-medium text-primary-dark mb-1"
          >
            Judul Task
          </label>
          <input
            id="create-task-title"
            type="text"
            bind:value={title}
            placeholder="Contoh: Implementasi API Tasks"
            class="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm text-primary-dark placeholder:text-gray-400 transition-all focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/15 focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            for="create-task-desc"
            class="block text-sm font-medium text-primary-dark mb-1"
          >
            Deskripsi
          </label>
          <textarea
            id="create-task-desc"
            rows="3"
            bind:value={description}
            placeholder="Jelaskan detail pekerjaan yang perlu diselesaikan..."
            class="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm text-primary-dark placeholder:text-gray-400 transition-all focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/15 focus:outline-none resize-none"
            required
          ></textarea>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              for="create-task-priority"
              class="block text-sm font-medium text-primary-dark mb-1"
            >
              Prioritas
            </label>
            <div class="relative">
              <button
                id="create-task-priority"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isPriorityOpen}
                onclick={(e) => {
                  e.stopPropagation();
                  isPriorityOpen = !isPriorityOpen;
                }}
                class={`w-full flex items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-primary-dark transition-all cursor-pointer ${
                  isPriorityOpen
                    ? "border-primary-blue ring-2 ring-primary-blue/15"
                    : "border-black/10 hover:border-black/20"
                }`}
              >
                <span class="flex items-center gap-2">
                  <span
                    class={`size-2 rounded-full shrink-0 ${selectedPriorityOption.dotClass}`}
                  ></span>
                  <span>{selectedPriorityOption.label}</span>
                </span>
                <ChevronDown
                  size={16}
                  class={`text-gray-400 transition-transform duration-200 ${
                    isPriorityOpen ? "rotate-180 text-primary-blue" : ""
                  }`}
                />
              </button>

              {#if isPriorityOpen}
                <div
                  role="listbox"
                  class="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-black/10 bg-white p-1.5 shadow-lg"
                >
                  {#each priorityOptions as opt (opt.value)}
                    <button
                      type="button"
                      role="option"
                      aria-selected={priority === opt.value}
                      onclick={(e) => {
                        e.stopPropagation();
                        priority = opt.value;
                        isPriorityOpen = false;
                      }}
                      class={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer ${
                        priority === opt.value
                          ? "bg-secondary-primary text-primary-blue font-medium"
                          : "text-primary-dark hover:bg-gray-50"
                      }`}
                    >
                      <span class="flex items-center gap-2">
                        <span class={`size-2 rounded-full shrink-0 ${opt.dotClass}`}
                        ></span>
                        <span>{opt.label}</span>
                      </span>
                      {#if priority === opt.value}
                        <Check size={15} class="text-primary-blue shrink-0" />
                      {/if}
                    </button>
                  {/each}
                </div>
              {/if}
            </div>
          </div>

          <div>
            <label
              for="create-task-due"
              class="block text-sm font-medium text-primary-dark mb-1"
            >
              Tenggat Waktu
            </label>
            <input
              id="create-task-due"
              type="date"
              bind:value={dueDate}
              class="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm text-primary-dark transition-all focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/15 focus:outline-none"
            />
          </div>
        </div>

        {#if store.errorMsg}
          <p class="text-sm text-red-500">{store.errorMsg}</p>
        {/if}

        <div
          class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2"
        >
          <button
            type="button"
            onclick={closeModal}
            class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={store.submitting}
            class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-medium bg-primary-blue text-white hover:bg-primary-blue/90 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {store.submitting ? "Menyimpan..." : "Simpan Task"}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
