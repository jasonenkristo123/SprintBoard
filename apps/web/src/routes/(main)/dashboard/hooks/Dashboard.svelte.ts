import { apiFetch } from "#lib/api.ts";
import type { Project } from "../../projects/types/ProjectType";
import type { Task, TaskStatus } from "../../projects/[id]/types/TaskType";
import type {
  ActiveProjectProgress,
  DashboardSummary,
  DashboardTaskItem,
  TaskSortMode,
} from "../types/DashboardType";

export class DashboardStore {
  summary = $state<DashboardSummary>({
    totalProjects: 0,
    totalTasks: 0,
    totalInProgressTasks: 0,
    totalDoneTasks: 0,
    completionTasks: 0,
  });
  activeProjects = $state<ActiveProjectProgress[]>([]);
  recentTasks = $state<DashboardTaskItem[]>([]);
  sortMode = $state<TaskSortMode>("newest");
  loading = $state(false);
  errorMsg = $state("");

  private projectTasksMap = new Map<string, Task[]>();

  sortedRecentTasks = $derived.by(() => {
    const list = [...this.recentTasks];

    if (this.sortMode === "dueDate") {
      list.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    return list.slice(0, 6);
  });

  toggleSortMode() {
    this.sortMode = this.sortMode === "newest" ? "dueDate" : "newest";
  }

  async loadDashboard() {
    try {
      this.loading = true;
      this.errorMsg = "";

      const [summaryRes, projectsRes] = await Promise.all([
        apiFetch<{ res?: DashboardSummary; data?: DashboardSummary }>(
          "/api/dashboard/summary",
        ),
        apiFetch<{ data: Project[] }>("/api/projects"),
      ]);

      const summaryData = summaryRes.res ?? summaryRes.data;
      if (summaryData) {
        this.summary = summaryData;
      }

      const allProjects = projectsRes.data ?? [];
      const tasksPerProject = await Promise.all(
        allProjects.map(async (project) => {
          try {
            const tasksRes = await apiFetch<Task[] | { data: Task[] }>(
              `/api/projects/${project.id}/tasks/`,
            );
            const items = Array.isArray(tasksRes)
              ? tasksRes
              : (tasksRes.data ?? []);
            return { project, items };
          } catch {
            return { project, items: [] as Task[] };
          }
        }),
      );

      this.projectTasksMap.clear();
      const activeList: ActiveProjectProgress[] = [];
      const collectedTasks: DashboardTaskItem[] = [];

      for (const { project, items } of tasksPerProject) {
        this.projectTasksMap.set(project.id, items);

        for (const task of items) {
          collectedTasks.push({
            ...task,
            projectName: project.name,
          });
        }

        if (project.status === "active") {
          const totalTasks = items.length;
          const doneTasks = items.filter((t) => t.status === "done").length;
          const progressPercent =
            totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

          activeList.push({
            ...project,
            totalTasks,
            doneTasks,
            progressPercent,
          });
        }
      }

      this.activeProjects = activeList;
      this.recentTasks = collectedTasks;
    } catch (error) {
      this.errorMsg =
        error instanceof Error
          ? error.message
          : "Gagal memuat ringkasan dashboard";
    } finally {
      this.loading = false;
    }
  }

  private recomputeSummaryAndProjects() {
    const allTasks = Array.from(this.projectTasksMap.values()).flat();
    const totalTasks = allTasks.length;
    const totalInProgressTasks = allTasks.filter(
      (t) => t.status === "in_progress",
    ).length;
    const totalDoneTasks = allTasks.filter((t) => t.status === "done").length;
    const completionTasks =
      totalTasks === 0 ? 0 : Math.round((totalDoneTasks / totalTasks) * 100);

    this.summary = {
      ...this.summary,
      totalTasks,
      totalInProgressTasks,
      totalDoneTasks,
      completionTasks,
    };

    this.activeProjects = this.activeProjects.map((project) => {
      const items = this.projectTasksMap.get(project.id) ?? [];
      const projTotal = items.length;
      const projDone = items.filter((t) => t.status === "done").length;
      const progressPercent =
        projTotal === 0 ? 0 : Math.round((projDone / projTotal) * 100);

      return {
        ...project,
        totalTasks: projTotal,
        doneTasks: projDone,
        progressPercent,
      };
    });
  }

  async toggleTaskDone(task: DashboardTaskItem) {
    const nextStatus: TaskStatus = task.status === "done" ? "todo" : "done";
    const previousRecent = this.recentTasks;
    const previousActive = this.activeProjects;
    const previousSummary = { ...this.summary };
    const previousMap = new Map(this.projectTasksMap);

    this.errorMsg = "";

    this.recentTasks = this.recentTasks.map((t) =>
      t.id === task.id ? { ...t, status: nextStatus } : t,
    );

    const projectItems = this.projectTasksMap.get(task.projectId) ?? [];
    this.projectTasksMap.set(
      task.projectId,
      projectItems.map((t) =>
        t.id === task.id ? { ...t, status: nextStatus } : t,
      ),
    );
    this.recomputeSummaryAndProjects();

    try {
      const res = await apiFetch<{ message: string; data: Task }>(
        `/api/projects/${task.projectId}/tasks/${task.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      this.recentTasks = this.recentTasks.map((t) =>
        t.id === task.id ? { ...res.data, projectName: task.projectName } : t,
      );
      const latestItems = this.projectTasksMap.get(task.projectId) ?? [];
      this.projectTasksMap.set(
        task.projectId,
        latestItems.map((t) => (t.id === task.id ? res.data : t)),
      );
      this.recomputeSummaryAndProjects();
    } catch (error) {
      this.recentTasks = previousRecent;
      this.activeProjects = previousActive;
      this.summary = previousSummary;
      this.projectTasksMap = previousMap;
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal memperbarui status task";
    }
  }
}
