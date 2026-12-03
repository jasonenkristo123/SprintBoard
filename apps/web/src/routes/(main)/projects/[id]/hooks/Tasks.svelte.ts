import { apiFetch } from "#lib/api.ts";
import type {
  Task,
  TaskCreateInput,
  TaskPriority,
  TaskStatus,
  TaskUpdateInput,
} from "../types/TaskType";

export class TasksStore {
  tasks = $state<Task[]>([]);
  loading = $state(false);
  submitting = $state(false);
  errorMsg = $state("");
  priorityFilter = $state<TaskPriority | "all">("all");

  isCreateModalOpen = $state(false);
  createDefaultStatus = $state<TaskStatus>("todo");
  isUpdateModalOpen = $state(false);
  isDeleteModalOpen = $state(false);
  selectedTask = $state<Task | null>(null);

  filteredTasks = $derived(
    this.tasks.filter(
      (task) =>
        this.priorityFilter === "all" || task.priority === this.priorityFilter,
    ),
  );

  totalTasks = $derived(this.tasks.length);
  doneTasks = $derived(
    this.tasks.filter((task) => task.status === "done").length,
  );
  progressPercent = $derived(
    this.totalTasks === 0
      ? 0
      : Math.round((this.doneTasks / this.totalTasks) * 100),
  );

  openCreateModal(status: TaskStatus = "todo") {
    this.errorMsg = "";
    this.createDefaultStatus = status;
    this.isCreateModalOpen = true;
  }

  closeCreateModal() {
    this.isCreateModalOpen = false;
  }

  openUpdateModal(task: Task) {
    this.errorMsg = "";
    this.selectedTask = task;
    this.isUpdateModalOpen = true;
  }

  closeUpdateModal() {
    this.isUpdateModalOpen = false;
    this.selectedTask = null;
  }

  openDeleteModal(task: Task) {
    this.errorMsg = "";
    this.selectedTask = task;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.selectedTask = null;
  }

  async getAllTask(projectId: string) {
    try {
      this.loading = true;
      this.errorMsg = "";

      const res = await apiFetch<Task[] | { data: Task[] }>(
        `/api/projects/${projectId}/tasks/`,
      );
      this.tasks = Array.isArray(res) ? res : res.data;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal mendapatkan data task";
    } finally {
      this.loading = false;
    }
  }

  async addTask(
    projectId: string,
    data: TaskCreateInput,
    initialStatus: TaskStatus = "todo",
  ): Promise<boolean> {
    try {
      this.submitting = true;
      this.errorMsg = "";

      const res = await apiFetch<{ message: string; data: Task }>(
        `/api/projects/${projectId}/tasks/`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
      );

      let createdTask = res.data;

      if (initialStatus !== "todo" && createdTask?.id) {
        const updatedRes = await apiFetch<{ message: string; data: Task }>(
          `/api/projects/${projectId}/tasks/${createdTask.id}`,
          {
            method: "PUT",
            body: JSON.stringify({ status: initialStatus }),
          },
        );
        createdTask = updatedRes.data;
      }

      if (createdTask) {
        this.tasks = [createdTask, ...this.tasks];
      }

      return true;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal menambahkan task";
      return false;
    } finally {
      this.submitting = false;
    }
  }

  async updateTask(
    projectId: string,
    taskId: string,
    data: TaskUpdateInput,
  ): Promise<boolean> {
    try {
      this.submitting = true;
      this.errorMsg = "";

      const res = await apiFetch<{ message: string; data: Task }>(
        `/api/projects/${projectId}/tasks/${taskId}`,
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
      );

      this.tasks = this.tasks.map((task) =>
        task.id === taskId ? res.data : task,
      );

      return true;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal mengupdate task";
      return false;
    } finally {
      this.submitting = false;
    }
  }

  async moveTaskStatus(
    projectId: string,
    taskId: string,
    newStatus: TaskStatus,
  ): Promise<void> {
    const previousTasks = this.tasks;
    this.errorMsg = "";

    this.tasks = this.tasks.map((task) =>
      task.id === taskId ? { ...task, status: newStatus } : task,
    );

    try {
      const res = await apiFetch<{ message: string; data: Task }>(
        `/api/projects/${projectId}/tasks/${taskId}`,
        {
          method: "PUT",
          body: JSON.stringify({ status: newStatus }),
        },
      );

      this.tasks = this.tasks.map((task) =>
        task.id === taskId ? res.data : task,
      );
    } catch (error) {
      this.tasks = previousTasks;
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal memindahkan task";
    }
  }

  async deleteTask(projectId: string, taskId: string): Promise<boolean> {
    try {
      this.submitting = true;
      this.errorMsg = "";

      await apiFetch<{ message: string }>(
        `/api/projects/${projectId}/tasks/${taskId}`,
        {
          method: "DELETE",
        },
      );

      this.tasks = this.tasks.filter((task) => task.id !== taskId);
      return true;
    } catch (error) {
      this.errorMsg =
        error instanceof Error ? error.message : "Gagal menghapus task";
      return false;
    } finally {
      this.submitting = false;
    }
  }
}
