<script lang="ts">
  import { BadgeCheck, Camera, Clock } from "@lucide/svelte";
  import type { ProfileStore } from "../hooks/Profile.svelte";

  let { store }: { store: ProfileStore } = $props();

  let fileInput: HTMLInputElement | undefined = $state();
  let uploadError = $state("");

  let initials = $derived(
    (store.user.name || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join(""),
  );

  let joinedDateLabel = $derived.by(() => {
    if (!store.user.createdAt) return "Baru bergabung";
    const parsed = new Date(store.user.createdAt);
    if (Number.isNaN(parsed.getTime())) return "Baru bergabung";
    return `Bergabung sejak ${new Intl.DateTimeFormat("id-ID", {
      month: "short",
      year: "numeric",
    }).format(parsed)}`;
  });

  function handleFileChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    uploadError = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      uploadError = "Format harus JPG, PNG, atau WebP.";
      input.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      uploadError = "Ukuran file maksimal 2MB.";
      input.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === "string") {
        await store.updateProfile({
          name: store.user.name,
          image: reader.result,
        });
      }
      input.value = "";
    };
    reader.readAsDataURL(file);
  }
</script>

<div class="flex flex-col gap-3 w-full">
  <!-- Primary Identity Card -->
  <div
    class="bg-white rounded-xl overflow-hidden shadow-xs border border-black/5"
  >
    <div class="h-1.5 w-full bg-primary-blue"></div>

    <div class="p-5 sm:p-6 flex flex-col items-center text-center">
      <!-- Avatar with Status Ring -->
      <div class="relative mb-3">
        <div
          class="size-28 rounded-full bg-[#dce9ff] p-1 shadow-xs overflow-hidden flex items-center justify-center"
        >
          {#if store.user.image}
            <img
              src={store.user.image}
              alt={store.user.name}
              class="size-full rounded-full object-cover"
            />
          {:else}
            <div
              class="size-full rounded-full bg-primary-blue text-white text-2xl font-bold flex items-center justify-center"
            >
              {initials}
            </div>
          {/if}
        </div>
        <span
          title="Akun Aktif"
          class="absolute bottom-1 right-2 size-4 rounded-full bg-[#006c49] ring-2 ring-white shadow-xs"
        ></span>
      </div>

      <!-- Name, Email & Role -->
      <div class="flex items-center justify-center gap-1.5">
        <h2 class="text-lg font-semibold text-primary-dark">
          {store.user.name}
        </h2>
        {#if store.user.emailVerified}
          <BadgeCheck size={18} class="text-primary-blue shrink-0" />
        {/if}
      </div>
      <p class="text-xs text-secondary-text mt-0.5">{store.user.email}</p>

      <div
        class="mt-2.5 inline-flex items-center px-3 py-1 rounded-full bg-[#e5eeff] text-[13px] font-medium text-primary-dark"
      >
        {store.user.profession || "Solo Developer"}
      </div>

      <!-- Change Photo Action -->
      <div class="w-full mt-5 space-y-1.5">
        <input
          bind:this={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onchange={handleFileChange}
          class="hidden"
        />
        <button
          type="button"
          disabled={store.saving}
          onclick={() => fileInput?.click()}
          class="w-full flex items-center justify-center gap-2 bg-secondary-primary hover:bg-[#e5eeff] text-primary-dark text-[13px] font-medium py-2 px-3 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
        >
          <Camera size={15} />
          <span>Ganti Foto</span>
        </button>
        <p class="text-xs text-secondary-text">
          Format JPG, PNG atau WebP. Maks 2MB.
        </p>
        {#if uploadError}
          <p class="text-xs text-red-500">{uploadError}</p>
        {/if}
      </div>

      <div class="w-full h-px bg-[#e5eeff] my-5"></div>

      <!-- Quick Summary Stats Grid -->
      <div class="grid grid-cols-2 gap-2.5 w-full text-left">
        <div class="bg-secondary-primary rounded-lg p-3">
          <p class="text-xs text-secondary-text">Proyek Aktif</p>
          <p class="text-lg font-bold text-primary-dark mt-0.5">
            {store.loadingStats ? "..." : store.stats.activeProjects}
          </p>
        </div>
        <div class="bg-secondary-primary rounded-lg p-3">
          <p class="text-xs text-secondary-text">Total Task</p>
          <p class="text-lg font-bold text-primary-dark mt-0.5">
            {store.loadingStats ? "..." : store.stats.totalTasks}
          </p>
        </div>
      </div>

      <!-- Joined Date -->
      <div
        class="flex items-center justify-center gap-1.5 text-xs text-secondary-text mt-4"
      >
        <Clock size={13} />
        <span>{joinedDateLabel}</span>
      </div>
    </div>
  </div>

  <!-- Completion Rate Card -->
  <div
    class="bg-white rounded-xl p-4 shadow-xs border border-black/5 space-y-2.5"
  >
    <div class="flex items-center justify-between gap-2">
      <p class="text-[13px] font-semibold text-primary-dark">
        Tingkat Penyelesaian
      </p>
      <span
        class="px-2 py-0.5 rounded bg-[#6cf8bb] text-[#00714d] text-[11px] font-semibold"
      >
        {store.completionPercent}% Optimal
      </span>
    </div>

    <div
      class="h-2 w-full bg-[#e5eeff] rounded-full overflow-hidden"
      role="progressbar"
      aria-valuenow={store.completionPercent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        class="h-full bg-primary-blue rounded-full transition-all duration-300"
        style={`width: ${store.completionPercent}%`}
      ></div>
    </div>

    <p class="text-xs text-secondary-text leading-relaxed">
      {store.stats.doneTasks} dari {store.stats.totalTasks} tugas terselesaikan
      dari seluruh proyek aktif Anda.
    </p>
  </div>
</div>
