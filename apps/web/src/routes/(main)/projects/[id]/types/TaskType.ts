export type Task = {
    id: string;
    projectId: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    position: number;
    createdAt: string;
    updatedAt: string;
    
};
export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskCreateData = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
export type TaskUpdateData = Partial<Omit<TaskCreateData, 'id'>> & Pick<Task, 'projectId' | 'id'>;
export type TaskDelete = Pick<Task, 'id' | 'projectId'>;
