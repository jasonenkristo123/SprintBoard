<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { authClient } from "#lib/api.ts";
  import {
    Root,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
  } from "#lib/components/ui/sidebar/index.ts";
  import { FolderKanban, LayoutGrid, LogOut, UserRound } from "@lucide/svelte";
  import type { AuthUser } from "../../../app.d";

  let { user }: { user: AuthUser } = $props();

  const sidebar = useSidebar();
  let loggingOut = $state(false);

  const menuItems = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutGrid,
    },
    {
      title: "Proyek",
      url: "/projects",
      icon: FolderKanban,
    },
    {
      title: "Profil",
      url: "/profile",
      icon: UserRound,
    },
  ];

  let initials = $derived(
    (user.name || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join(""),
  );

  async function handleLogout() {
    try {
      loggingOut = true;
      await authClient.signOut();
      sidebar.setOpenMobile(false);
      await goto("/login", { invalidateAll: true });
    } finally {
      loggingOut = false;
    }
  }
</script>

<Root collapsible="icon">
  <SidebarHeader class="px-3 py-4">
    <a
      href="/dashboard"
      onclick={() => sidebar.setOpenMobile(false)}
      class="flex items-center gap-2.5 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
    >
      <div
        class="size-8 rounded-lg bg-primary-blue text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs"
      >
        S
      </div>
      <span
        class="font-semibold text-lg tracking-tight text-primary-dark truncate group-data-[collapsible=icon]:hidden"
      >
        SprintBoard
      </span>
    </a>
  </SidebarHeader>

  <SidebarContent>
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu class="gap-1">
          {#each menuItems as item (item.title)}
            {@const active = page.url.pathname.startsWith(item.url)}
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={active}
                tooltipContent={item.title}
                class="h-10 rounded-xl px-3 text-[13px] font-medium text-secondary-text hover:bg-secondary-primary hover:text-primary-dark data-[active=true]:bg-primary-blue data-[active=true]:text-white data-[active=true]:hover:bg-primary-blue/90 data-[active=true]:hover:text-white transition-colors"
              >
                {#snippet child({ props })}
                  <a
                    href={item.url}
                    onclick={() => sidebar.setOpenMobile(false)}
                    {...props}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </a>
                {/snippet}
              </SidebarMenuButton>
            </SidebarMenuItem>
          {/each}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  </SidebarContent>

  <SidebarFooter class="p-3">
    <div
      class="bg-secondary-primary rounded-xl p-2 flex items-center justify-between gap-2 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center"
    >
      <a
        href="/profile"
        onclick={() => sidebar.setOpenMobile(false)}
        class="flex items-center gap-2.5 min-w-0 flex-1 group-data-[collapsible=icon]:hidden"
      >
        <div
          class="size-8 rounded-full bg-[#dce9ff] overflow-hidden flex items-center justify-center shrink-0"
        >
          {#if user.image}
            <img
              src={user.image}
              alt={user.name}
              class="size-full object-cover"
            />
          {:else}
            <span class="text-xs font-bold text-primary-blue">{initials}</span>
          {/if}
        </div>
        <div class="min-w-0">
          <p class="text-[13px] font-medium text-primary-dark truncate">
            {user.name}
          </p>
          <p class="text-[11px] text-secondary-text truncate">
            {user.profession || "Solo Developer"}
          </p>
        </div>
      </a>

      <button
        type="button"
        title="Keluar"
        aria-label="Keluar dari akun"
        disabled={loggingOut}
        onclick={handleLogout}
        class="p-2 rounded-lg text-secondary-text hover:bg-white hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
      >
        <LogOut size={16} />
      </button>
    </div>
  </SidebarFooter>

  <SidebarRail />
</Root>
