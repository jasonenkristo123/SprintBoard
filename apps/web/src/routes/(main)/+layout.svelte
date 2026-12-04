<script lang="ts">
  import { page } from "$app/state";
  import SidebarInset from "#lib/components/ui/sidebar/sidebar-inset.svelte";
  import SidebarProvider from "#lib/components/ui/sidebar/sidebar-provider.svelte";
  import SidebarTrigger from "#lib/components/ui/sidebar/sidebar-trigger.svelte";
  import AppSidebar from "#lib/shared/components/AppSidebar.svelte";
  import { Calendar } from "@lucide/svelte";

  let { data, children } = $props();

  let currentSectionTitle = $derived.by(() => {
    const pathname = page.url.pathname;
    if (pathname.startsWith("/projects")) return "Proyek";
    if (pathname.startsWith("/profile")) return "Profil";
    return "Ikhtisar";
  });

  let todayLabel = $derived(
    new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
    }).format(new Date()),
  );

  let initials = $derived(
    (data.user.name || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join(""),
  );
</script>

<SidebarProvider>
  <AppSidebar user={data.user} />
  <SidebarInset>
    <header
      class="h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-black/5 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <SidebarTrigger class="cursor-pointer shrink-0" />
        <span class="h-4 w-px bg-black/10 shrink-0"></span>
        <div class="flex items-center gap-1.5 text-xs truncate">
          <span class="text-secondary-text hidden xs:inline">Ruang Kerja</span>
          <span class="text-[#c7c4d8] hidden xs:inline">/</span>
          <span class="font-semibold text-primary-dark text-[13px] truncate">
            {currentSectionTitle}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-3 sm:gap-4 shrink-0">
        <div
          class="hidden sm:inline-flex items-center gap-1.5 bg-secondary-primary px-3 py-1 rounded-full text-xs text-secondary-text"
        >
          <Calendar size={13} />
          <span>{todayLabel}</span>
        </div>

        <a
          href="/profile"
          class="flex items-center gap-2 hover:opacity-85 transition-opacity"
        >
          <div
            class="size-8 rounded-full bg-[#dce9ff] overflow-hidden flex items-center justify-center shrink-0"
          >
            {#if data.user.image}
              <img
                src={data.user.image}
                alt={data.user.name}
                class="size-full object-cover"
              />
            {:else}
              <span class="text-xs font-bold text-primary-blue">
                {initials}
              </span>
            {/if}
          </div>
          <span
            class="hidden md:inline text-[13px] font-medium text-primary-dark max-w-36 truncate"
          >
            {data.user.name}
          </span>
        </a>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto">
      {@render children()}
    </main>
  </SidebarInset>
</SidebarProvider>
