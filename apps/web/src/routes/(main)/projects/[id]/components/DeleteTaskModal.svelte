<script lang="ts">
  import type { TasksStore } from "../hooks/Tasks.svelte";

  let { store, projectId }: { store: TasksStore; projectId: string } = $props();

  async function handleDelete() {
    if (!store.selectedTask) return;

    const ok = await store.deleteTask(projectId, store.selectedTask.id);
    if (ok) {
      store.closeDeleteModal();
    }
  }
</script>

{#if store.isDeleteModalOpen && store.selectedTask}
  <div
    class="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs"
    role="presentation"
    onclick={(e) => {
      if (e.target === e.currentTarget) store.closeDeleteModal();
    }}
  >
    <div
      class="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-xl my-auto"
    >
      <div class="flex flex-col w-full text-center">
        <h2 class="text-red-600 font-semibold text-base">
          Apakah kamu yakin akan menghapus task ini?
        </h2>
        <p class="text-sm text-secondary-text mt-2 line-clamp-2">
          "{store.selectedTask.title}"
        </p>

        {#if store.errorMsg}
          <p class="text-sm text-red-500 mt-3">{store.errorMsg}</p>
        {/if}

        <div class="flex items-center justify-center w-full gap-3 mt-6">
          <button
            type="button"
            disabled={store.submitting}
            onclick={() => store.closeDeleteModal()}
            class="flex-1 sm:flex-none bg-primary-background hover:bg-gray-200/70 px-6 py-2.5 rounded-xl text-sm font-medium text-primary-dark transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={store.submitting}
            onclick={handleDelete}
            class="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            {store.submitting ? "Menunggu..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
