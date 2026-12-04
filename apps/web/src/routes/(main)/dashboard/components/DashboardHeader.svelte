<script lang="ts">
  import { Plus } from "@lucide/svelte";

  let { userName }: { userName: string } = $props();

  let firstName = $derived(
    (userName || "Pengguna").trim().split(/\s+/)[0] || "Pengguna",
  );
</script>

<header
  class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
>
  <div class="space-y-1">
    <div class="flex items-center gap-2">
      <h1
        class="text-2xl font-semibold tracking-tight text-primary-dark leading-8"
      >
        Halo, {firstName}
      </h1>
      <span class="text-xl leading-7" aria-hidden="true">👋</span>
    </div>
    <p class="text-sm text-secondary-text">
      Berikut ringkasan progres proyek pribadi Anda minggu ini.
    </p>
  </div>

  <a
    href="/projects"
    class="inline-flex items-center justify-center gap-1.5 bg-primary-blue hover:bg-primary-blue/90 text-white text-[13px] font-medium px-5 py-2.5 rounded-xl shadow-xs transition-colors self-start sm:self-auto shrink-0"
  >
    <Plus size={16} />
    <span>Proyek Baru</span>
  </a>
</header>
