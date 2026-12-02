import { apiFetch } from "#lib/api.ts";
import { reddit } from "better-auth";
import type { Task } from "../types/TaskType";

export class TasksStore {
    tasks = $state<Task[]>([]);
    loading = $state(false);
    errorMsg = $state("");


    async getAllTask(projectId: string) {
        try {
            this.loading = true;

            const res = await apiFetch<{ data: Task[] }>(`/api/projects/${projectId}/tasks/`);

            this.tasks = res.data;
        } catch (error) {
            this.errorMsg = error instanceof Error ? error.message : "Gagal mendapatkan data";
        } finally {
            this.loading = false;
        }
    }

    async addTask(projectId: string, data: Task): Promise<Boolean> {
        try {
            this.loading = true;
            this.errorMsg = "";

            if (!data) {
                return false;
            }

            const res = await apiFetch<{ message: string, data: Task }>(`/api/projects/${projectId}/tasks/`, {
                method: "POST",
                body: JSON.stringify(data),
            });

            this.tasks = [res.data, ...this.tasks];

            return true;

        } catch (error) {
            this.errorMsg = error instanceof Error ? error.message : "Gagal menambahkan task";
            return false;
        } finally {
            this.loading = false;
        }
    }

    async updateTask(projectId: string, data: Task): Promise<Boolean> {
        try {
            this.loading = true;
            this.errorMsg = "";

            const res = await apiFetch<{ message: string, data: Task }>(`/api/projects/${projectId}/tasks/${data.id}`, {
                method: "PATCH",
                body: JSON.stringify(data)
            })

            this.tasks = this.tasks.map((task) => task.id === data.id ? res.data : task);

            return true;
        } catch (error) {
            this.errorMsg = error instanceof Error ? error.message : "Gagal mengupdate task";
            return false;
        } finally {
            this.loading = false;
        }
    }

    async deleteTask(projectId: string, taskId: string): Promise<Boolean> {
        try {
            this.loading = true;
            this.errorMsg = "";

            const res = await apiFetch<{ message: string }>(`/api/projects/${projectId}/tasks/${taskId}`, {
                method: "DELETE"
            })

            if (res) {
                this.tasks = this.tasks.filter((task) => task.id !== taskId);
            }
            return true;
        } catch (error) {
            this.errorMsg = error instanceof Error ? error.message : "Gagal menghapus task";
            return false;
        } finally {
            this.loading = false;
        }
    }
}