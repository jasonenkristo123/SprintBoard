<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { ProfileStore } from "./hooks/Profile.svelte";
  import ProfileIdentityCard from "./components/ProfileIdentityCard.svelte";
  import ProfileSettingsPanel from "./components/ProfileSettingsPanel.svelte";

  let { data } = $props();

  const store = new ProfileStore(untrack(() => data.user));

  $effect(() => {
    store.user = data.user;
  });

  onMount(() => {
    store.loadStats();
  });
</script>

<section
  class="w-full min-h-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-primary-background"
>
  <!-- Top Banner: Breadcrumb, Title & Status Pill -->
  <div
    class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6"
  >
    <div class="space-y-1">
      <div class="flex items-center gap-1.5 text-[13px] font-medium">
        <span class="text-secondary-text">Pengaturan</span>
        <span class="text-[#c7c4d8]">/</span>
        <span class="text-[#3525cd] font-semibold">Profil Pengguna</span>
      </div>
      <h1
        class="text-2xl sm:text-[32px] font-bold tracking-tight text-primary-dark leading-tight"
      >
        Profil Pengguna
      </h1>
      <p class="text-sm text-secondary-text">
        Kelola informasi pribadi, identitas akun, dan keamanan kata sandi Anda.
      </p>
    </div>

    <div
      class="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-xs border border-black/5 self-start sm:self-end shrink-0"
    >
      <span class="size-2 rounded-full bg-[#006c49]"></span>
      <span class="text-[13px] font-medium text-secondary-text">
        Status Akun:
        <span class="font-semibold text-[#006c49]">Aktif</span>
      </span>
    </div>
  </div>

  <!-- 2-Column Responsive Workspace Grid -->
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <div class="lg:col-span-4">
      <ProfileIdentityCard {store} />
    </div>
    <div class="lg:col-span-8">
      <ProfileSettingsPanel {store} />
    </div>
  </div>
</section>
