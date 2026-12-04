<script lang="ts">
  import { untrack } from "svelte";
  import {
    Check,
    CheckCircle2,
    ChevronDown,
    Eye,
    EyeOff,
    IdCard,
    Lock,
    Shield,
  } from "@lucide/svelte";
  import type { ProfileStore } from "../hooks/Profile.svelte";
  import type { ProfileTab } from "../types/ProfileType";

  let { store }: { store: ProfileStore } = $props();

  let name = $state(untrack(() => store.user.name ?? ""));
  let bio = $state(untrack(() => store.user.bio ?? ""));
  let profession = $state(untrack(() => store.user.profession ?? ""));
  let timezone = $state(untrack(() => store.user.timezone || "Asia/Jakarta"));
  let isTimezoneOpen = $state(false);

  $effect(() => {
    name = store.user.name ?? "";
    bio = store.user.bio ?? "";
    profession = store.user.profession ?? "";
    timezone = store.user.timezone || "Asia/Jakarta";
  });

  let currentPassword = $state("");
  let newPassword = $state("");
  let confirmPassword = $state("");
  let showCurrentPassword = $state(false);
  let showNewPassword = $state(false);
  let showConfirmPassword = $state(false);

  const timezoneOptions = [
    { value: "Asia/Jakarta", label: "WIB - Asia/Jakarta (UTC+07:00)" },
    { value: "Asia/Makassar", label: "WITA - Asia/Makassar (UTC+08:00)" },
    { value: "Asia/Jayapura", label: "WIT - Asia/Jayapura (UTC+09:00)" },
    { value: "UTC", label: "UTC - Coordinated Universal Time (UTC+00:00)" },
  ];

  let selectedTimezoneLabel = $derived(
    timezoneOptions.find((tz) => tz.value === timezone)?.label ??
      timezoneOptions[0].label,
  );

  function selectTab(tab: ProfileTab) {
    store.activeTab = tab;
    const targetId =
      tab === "personal" ? "section-personal" : "section-security";
    document.getElementById(targetId)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }

  function handleReset() {
    name = store.user.name ?? "";
    bio = store.user.bio ?? "";
    profession = store.user.profession ?? "";
    timezone = store.user.timezone || "Asia/Jakarta";
    currentPassword = "";
    newPassword = "";
    confirmPassword = "";
    store.clearMessages();
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    const hasPasswordInput =
      currentPassword.length > 0 ||
      newPassword.length > 0 ||
      confirmPassword.length > 0;

    const profileOk = await store.updateProfile({
      name: name.trim(),
      bio: bio.trim(),
      profession: profession.trim(),
      timezone,
    });

    if (!profileOk) return;

    if (hasPasswordInput) {
      const pwOk = await store.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (pwOk) {
        currentPassword = "";
        newPassword = "";
        confirmPassword = "";
      }
    }
  }
</script>

<svelte:window onclick={() => (isTimezoneOpen = false)} />

<div class="flex flex-col gap-5 w-full">
  <!-- Segmented Navigation Tabs -->
  <div>
    <div
      class="bg-secondary-primary inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl"
    >
      <button
        type="button"
        onclick={() => selectTab("personal")}
        class={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
          store.activeTab === "personal"
            ? "bg-white text-[#3525cd] shadow-xs"
            : "text-secondary-text hover:text-primary-dark"
        }`}
      >
        <IdCard size={15} />
        <span>Data Diri</span>
      </button>

      <button
        type="button"
        onclick={() => selectTab("security")}
        class={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
          store.activeTab === "security"
            ? "bg-white text-[#3525cd] shadow-xs"
            : "text-secondary-text hover:text-primary-dark"
        }`}
      >
        <Lock size={15} />
        <span>Keamanan & Kata Sandi</span>
      </button>
    </div>
  </div>

  <!-- Main Settings Form -->
  <form onsubmit={handleSubmit} class="flex flex-col gap-5 w-full">
    <!-- SECTION 1: Informasi Akun -->
    <section
      id="section-personal"
      class="bg-white rounded-xl p-5 sm:p-8 shadow-xs border border-black/5 space-y-5"
    >
      <div>
        <h3 class="text-lg font-semibold text-primary-dark">Informasi Akun</h3>
        <p class="text-xs text-secondary-text mt-0.5">
          Perbarui rincian identitas dan deskripsi kerja Anda di dalam
          SprintBoard.
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <!-- Nama Lengkap -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label
              for="profile-name"
              class="text-[13px] font-semibold text-primary-dark"
            >
              Nama Lengkap
            </label>
            <span class="text-[11px] text-[#ba1a1a]">*Wajib</span>
          </div>
          <input
            id="profile-name"
            type="text"
            bind:value={name}
            required
            placeholder="Nama lengkap Anda"
            class="w-full bg-secondary-primary rounded-lg px-3 py-2.5 text-sm text-primary-dark shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all"
          />
        </div>

        <!-- Alamat Email -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label
              for="profile-email"
              class="text-[13px] font-semibold text-primary-dark"
            >
              Alamat Email
            </label>
            {#if store.user.emailVerified}
              <span
                class="inline-flex items-center gap-1 text-[11px] font-medium text-[#006c49]"
              >
                <CheckCircle2 size={12} />
                <span>Terverifikasi</span>
              </span>
            {:else}
              <span class="text-[11px] font-medium text-amber-600">
                Belum Terverifikasi
              </span>
            {/if}
          </div>
          <input
            id="profile-email"
            type="email"
            value={store.user.email}
            readonly
            disabled
            class="w-full bg-secondary-primary rounded-lg px-3 py-2.5 text-sm text-secondary-text shadow-xs border border-transparent cursor-not-allowed opacity-85"
          />
        </div>

        <!-- Bio Singkat -->
        <div class="sm:col-span-2 space-y-1.5">
          <div class="flex items-center justify-between">
            <label
              for="profile-bio"
              class="text-[13px] font-semibold text-primary-dark"
            >
              Bio Singkat
            </label>
            <span class="text-xs text-secondary-text">
              Maks 160 karakter ({bio.length}/160)
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows="3"
            maxlength={160}
            bind:value={bio}
            placeholder="Ceritakan singkat fokus kerja atau keahlian Anda..."
            class="w-full bg-secondary-primary rounded-lg px-3 py-2.5 text-sm text-primary-dark shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all resize-none"
          ></textarea>
          <p class="text-xs text-secondary-text">
            Deskripsi ini terlihat oleh kolaborator dan muncul di profil ringkas
            kartu tugas.
          </p>
        </div>

        <!-- Peran Spesialisasi -->
        <div class="space-y-1.5">
          <label
            for="profile-profession"
            class="block text-[13px] font-semibold text-primary-dark"
          >
            Peran Spesialisasi
          </label>
          <input
            id="profile-profession"
            type="text"
            bind:value={profession}
            maxlength={100}
            placeholder="Contoh: Solo Developer & Freelancer"
            class="w-full bg-secondary-primary rounded-lg px-3 py-2.5 text-sm text-primary-dark shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all"
          />
        </div>

        <!-- Zona Waktu Default (Custom Select) -->
        <div class="space-y-1.5">
          <label
            for="profile-timezone"
            class="block text-[13px] font-semibold text-primary-dark"
          >
            Zona Waktu Default
          </label>
          <div class="relative">
            <button
              id="profile-timezone"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isTimezoneOpen}
              onclick={(e) => {
                e.stopPropagation();
                isTimezoneOpen = !isTimezoneOpen;
              }}
              class={`w-full flex items-center justify-between gap-2 bg-secondary-primary rounded-lg px-3 py-2.5 text-sm text-primary-dark shadow-xs border transition-all cursor-pointer ${
                isTimezoneOpen
                  ? "border-primary-blue bg-white ring-2 ring-primary-blue/15"
                  : "border-transparent hover:border-black/10"
              }`}
            >
              <span class="truncate">{selectedTimezoneLabel}</span>
              <ChevronDown
                size={16}
                class={`text-secondary-text shrink-0 transition-transform duration-200 ${
                  isTimezoneOpen ? "rotate-180 text-primary-blue" : ""
                }`}
              />
            </button>

            {#if isTimezoneOpen}
              <div
                role="listbox"
                class="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-black/10 bg-white p-1.5 shadow-lg"
              >
                {#each timezoneOptions as tz (tz.value)}
                  <button
                    type="button"
                    role="option"
                    aria-selected={timezone === tz.value}
                    onclick={(e) => {
                      e.stopPropagation();
                      timezone = tz.value;
                      isTimezoneOpen = false;
                    }}
                    class={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                      timezone === tz.value
                        ? "bg-secondary-primary text-primary-blue font-medium"
                        : "text-primary-dark hover:bg-gray-50"
                    }`}
                  >
                    <span class="truncate">{tz.label}</span>
                    {#if timezone === tz.value}
                      <Check size={15} class="text-primary-blue shrink-0" />
                    {/if}
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: Ubah Kata Sandi -->
    <section
      id="section-security"
      class="bg-white rounded-xl p-5 sm:p-8 shadow-xs border border-black/5 space-y-5"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-primary-dark">
            Ubah Kata Sandi
          </h3>
          <p class="text-xs text-secondary-text mt-0.5">
            Pastikan akun Anda tetap aman dengan menggunakan kombinasi kata
            sandi yang tangguh.
          </p>
        </div>
        <Shield size={20} class="text-secondary-text shrink-0 mt-1" />
      </div>

      <div class="max-w-xl space-y-4">
        <!-- Kata Sandi Saat Ini -->
        <div class="space-y-1.5">
          <label
            for="current-password"
            class="block text-[13px] font-semibold text-primary-dark"
          >
            Kata Sandi Saat Ini
          </label>
          <div class="relative">
            <input
              id="current-password"
              type={showCurrentPassword ? "text" : "password"}
              bind:value={currentPassword}
              placeholder="••••••••"
              class="w-full bg-secondary-primary rounded-lg pl-3 pr-10 py-2.5 text-sm text-primary-dark placeholder:text-gray-400 shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all"
            />
            <button
              type="button"
              aria-label="Tampilkan kata sandi saat ini"
              onclick={() => (showCurrentPassword = !showCurrentPassword)}
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-dark cursor-pointer"
            >
              {#if showCurrentPassword}
                <EyeOff size={17} />
              {:else}
                <Eye size={17} />
              {/if}
            </button>
          </div>
        </div>

        <!-- Kata Sandi Baru -->
        <div class="space-y-1.5">
          <label
            for="new-password"
            class="block text-[13px] font-semibold text-primary-dark"
          >
            Kata Sandi Baru
          </label>
          <div class="relative">
            <input
              id="new-password"
              type={showNewPassword ? "text" : "password"}
              bind:value={newPassword}
              placeholder="Minimal 8 karakter"
              class="w-full bg-secondary-primary rounded-lg pl-3 pr-10 py-2.5 text-sm text-primary-dark placeholder:text-gray-400 shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all"
            />
            <button
              type="button"
              aria-label="Tampilkan kata sandi baru"
              onclick={() => (showNewPassword = !showNewPassword)}
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-dark cursor-pointer"
            >
              {#if showNewPassword}
                <EyeOff size={17} />
              {:else}
                <Eye size={17} />
              {/if}
            </button>
          </div>
          <p class="text-xs text-secondary-text">
            Gunakan minimal 8 karakter dengan paduan huruf besar, huruf kecil,
            dan angka.
          </p>
        </div>

        <!-- Konfirmasi Kata Sandi Baru -->
        <div class="space-y-1.5">
          <label
            for="confirm-password"
            class="block text-[13px] font-semibold text-primary-dark"
          >
            Konfirmasi Kata Sandi Baru
          </label>
          <div class="relative">
            <input
              id="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              bind:value={confirmPassword}
              placeholder="Ulangi kata sandi baru"
              class="w-full bg-secondary-primary rounded-lg pl-3 pr-10 py-2.5 text-sm text-primary-dark placeholder:text-gray-400 shadow-xs border border-transparent focus:border-primary-blue focus:bg-white focus:ring-2 focus:ring-primary-blue/15 focus:outline-none transition-all"
            />
            <button
              type="button"
              aria-label="Tampilkan konfirmasi kata sandi"
              onclick={() => (showConfirmPassword = !showConfirmPassword)}
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-dark cursor-pointer"
            >
              {#if showConfirmPassword}
                <EyeOff size={17} />
              {:else}
                <Eye size={17} />
              {/if}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Status Messages -->
    {#if store.errorMsg}
      <div
        class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600"
      >
        {store.errorMsg}
      </div>
    {/if}

    {#if store.successMsg}
      <div
        class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700"
      >
        {store.successMsg}
      </div>
    {/if}

    <!-- Action Buttons -->
    <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
      <button
        type="button"
        disabled={store.saving}
        onclick={handleReset}
        class="px-5 py-2.5 rounded-lg text-[13px] font-medium text-secondary-text hover:bg-gray-200/60 transition-colors cursor-pointer disabled:opacity-50"
      >
        Batal
      </button>
      <button
        type="submit"
        disabled={store.saving}
        class="inline-flex items-center justify-center gap-2 bg-primary-blue hover:bg-primary-blue/90 text-white px-5 py-2.5 rounded-lg text-[13px] font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50"
      >
        <Check size={16} />
        <span>{store.saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
      </button>
    </div>
  </form>
</div>
