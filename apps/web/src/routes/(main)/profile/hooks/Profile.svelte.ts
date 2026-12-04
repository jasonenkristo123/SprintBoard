import { apiFetch, authClient } from "#lib/api.ts";
import type { Project } from "../../projects/types/ProjectType";
import type { Task } from "../../projects/[id]/types/TaskType";
import type {
  ChangePasswordInput,
  ProfileStats,
  ProfileTab,
  ProfileUser,
  UpdateProfileInput,
} from "../types/ProfileType";

export class ProfileStore {
  user = $state<ProfileUser>({} as ProfileUser);
  stats = $state<ProfileStats>({
    activeProjects: 0,
    totalTasks: 0,
    doneTasks: 0,
  });
  activeTab = $state<ProfileTab>("personal");
  loadingStats = $state(false);
  saving = $state(false);
  errorMsg = $state("");
  successMsg = $state("");

  constructor(initialUser: ProfileUser) {
    this.user = initialUser;
  }

  completionPercent = $derived(
    this.stats.totalTasks === 0
      ? 0
      : Math.round((this.stats.doneTasks / this.stats.totalTasks) * 100),
  );

  clearMessages() {
    this.errorMsg = "";
    this.successMsg = "";
  }

  async loadStats() {
    try {
      this.loadingStats = true;
      const projectsRes = await apiFetch<{ data: Project[] }>("/api/projects");
      const allProjects = projectsRes.data ?? [];
      const activeProjects = allProjects.filter(
        (p) => p.status === "active",
      ).length;

      const taskLists = await Promise.all(
        allProjects.map((project) =>
          apiFetch<Task[] | { data: Task[] }>(
            `/api/projects/${project.id}/tasks/`,
          )
            .then((res) => (Array.isArray(res) ? res : (res.data ?? [])))
            .catch(() => [] as Task[]),
        ),
      );

      const allTasks = taskLists.flat();
      const totalTasks = allTasks.length;
      const doneTasks = allTasks.filter((t) => t.status === "done").length;

      this.stats = {
        activeProjects,
        totalTasks,
        doneTasks,
      };
    } catch {
      // Keep default stats if fetch fails
    } finally {
      this.loadingStats = false;
    }
  }

  async updateProfile(data: UpdateProfileInput): Promise<boolean> {
    try {
      this.saving = true;
      this.clearMessages();

      const payload: Record<string, string | undefined> = {
        name: data.name,
        bio: data.bio,
        profession: data.profession,
        timezone: data.timezone,
      };

      if (data.image !== undefined) {
        payload.image = data.image;
      }

      const { error } = await authClient.updateUser(
        payload as Parameters<typeof authClient.updateUser>[0],
      );

      if (error) {
        this.errorMsg = error.message ?? "Gagal memperbarui profil";
        return false;
      }

      this.user = {
        ...this.user,
        name: data.name,
        bio: data.bio ?? this.user.bio,
        profession: data.profession ?? this.user.profession,
        timezone: data.timezone ?? this.user.timezone,
        image: data.image !== undefined ? data.image : this.user.image,
      };

      this.successMsg = "Perubahan profil berhasil disimpan.";
      return true;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal memperbarui profil";
      return false;
    } finally {
      this.saving = false;
    }
  }

  async changePassword(data: ChangePasswordInput): Promise<boolean> {
    this.clearMessages();

    if (data.newPassword.length < 8) {
      this.errorMsg = "Kata sandi baru minimal 8 karakter.";
      return false;
    }

    if (data.newPassword !== data.confirmPassword) {
      this.errorMsg = "Konfirmasi kata sandi baru tidak cocok.";
      return false;
    }

    try {
      this.saving = true;

      const { error } = await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: false,
      });

      if (error) {
        this.errorMsg = error.message ?? "Gagal mengubah kata sandi.";
        return false;
      }

      this.successMsg = "Kata sandi berhasil diperbarui.";
      return true;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal mengubah kata sandi.";
      return false;
    } finally {
      this.saving = false;
    }
  }
}
