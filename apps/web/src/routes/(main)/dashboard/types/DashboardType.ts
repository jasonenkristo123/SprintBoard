import type { Project } from "../../projects/types/ProjectType";
import type { Task } from "../../projects/[id]/types/TaskType";

export type DashboardSummary = {
  totalProjects: number;
  totalTasks: number;
  totalInProgressTasks: number;
  totalDoneTasks: number;
  completionTasks: number;
};

export type ActiveProjectProgress = Project & {
  totalTasks: number;
  doneTasks: number;
  progressPercent: number;
};

export type DashboardTaskItem = Task & {
  projectName: string;
};

export type TaskSortMode = "newest" | "dueDate";
