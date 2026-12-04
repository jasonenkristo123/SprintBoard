<script lang="ts">
  import { ArrowRight, Ellipsis, FolderKanban } from "@lucide/svelte";
  import type { DashboardStore } from "../hooks/Dashboard.svelte";

  let { store }: { store: DashboardStore } = $props();

  let topProjects = $derived(store.activeProjects.slice(0, 3));

  function getProgressTheme(percent: number) {
    if (percent >= 70) {
      return {
        textClass: "text-[#006c49]",
        barClass: "bg-[#006c49]",
      };
    }
    if (percent >= 40) {
      return {
        textClass: "text-[#3525cd]",
        barClass: "bg-primary-blue",
      };
    }
    return {
      textClass: "text-secondary-text",
      barClass: "bg-[#777587]",
    };
  }
</script>

<section class="space-y-3">
  <div class="flex items-center justify-between gap-3">
    <div class="flex items-center gap-2">
      <h2 class="text-lg font-semibold text-primary-dark tracking-tight">
        Proyek Aktif
      </h2>
      <span
        class="bg-[#e5eeff] text-secondary-text text-[11px] font-semibold px-2 py-0.5 rounded-full"
      >
        {store.activeProjects.length}
      </span>
    </div>

    <a
      href="/projects"
      class="inline-flex items-center gap-1 text-[13px] font-medium text-[#3525cd] hover:gap-1.5 transition-all"
    >
      <span>Lihat Semua</span>
      <ArrowRight size={14} />
    </a>
  </div>

  {#if store.loading}
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {#each [1, 2, 3] as item (item)}
        <div
          class="bg-white rounded-2xl p-5 shadow-xs border border-black/5 space-y-4 animate-pulse"
        >
          <div class="h-6 w-24 rounded-lg bg-gray-200"></div>
          <div class="space-y-2">
            <div class="h-5 w-3/4 rounded bg-gray-200"></div>
            <div class="h-4 w-full rounded bg-gray-100"></div>
          </div>
          <div class="pt-3 border-t border-black/5 space-y-2">
            <div class="h-3.5 w-1/2 rounded bg-gray-100"></div>
            <div class="h-2 w-full rounded-full bg-gray-200"></div>
          </div>
        </div>
      {/each}
    </div>
  {:else if topProjects.length === 0}
    <div
      class="bg-white rounded-2xl border border-dashed border-black/15 p-8 text-center"
    >
      <p class="text-sm font-medium text-primary-dark">
        Belum ada proyek aktif saat ini.
      </p>
      <a
        href="/projects"
        class="inline-flex items-center gap-1 text-xs font-semibold text-primary-blue mt-2 hover:underline"
      >
        Buat proyek baru di halaman Proyek →
      </a>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {#each topProjects as project, index (project.id)}
        {@const theme = getProgressTheme(project.progressPercent)}
        <a
          href={`/projects/${project.id}`}
          class="group bg-white rounded-2xl shadow-xs border border-black/5 hover:border-primary-blue/25 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
        >
          <div class="p-5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span
                class={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                  index === 0
                    ? "bg-[#e2dfff] text-[#3323cc]"
                    : "bg-[#e5eeff] text-primary-dark"
                }`}
              >
                <FolderKanban size={12} />
                <span>{project.category || "Umum"}</span>
              </span>

              <span class="text-gray-400 group-hover:text-primary-dark">
                <Ellipsis size={17} />
              </span>
            </div>

            <h3
              class="text-lg font-semibold text-primary-dark group-hover:text-primary-blue transition-colors line-clamp-1 pt-0.5"
            >
              {project.name}
            </h3>

            <p class="text-xs text-secondary-text leading-4 line-clamp-2 min-h-8">
              {project.description || "Tidak ada deskripsi proyek."}
            </p>
          </div>

          <div class="bg-[#eff4ff]/50 px-5 py-4 space-y-2">
            <div class="flex items-center justify-between gap-2 text-[13px]">
              <span class="font-medium text-secondary-text">
                {project.doneTasks} dari {project.totalTasks} task selesai
              </span>
              <span class={`font-semibold ${theme.textClass}`}>
                {project.progressPercent}%
              </span>
            </div>

            <div class="h-2 w-full bg-[#e5eeff] rounded-full overflow-hidden">
              <div
                class={`h-full rounded-full transition-all duration-300 ${theme.barClass}`}
                style={`width: ${project.progressPercent}%`}
              ></div>
            </div>
          </div>
        </a>
      {/each}
    </div>
  {/if}
</section>
