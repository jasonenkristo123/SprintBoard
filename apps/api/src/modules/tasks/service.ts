import { and, desc, eq } from "drizzle-orm"
import { db } from "../../db"
import { projects, tasks } from "../../db/schema"
import type { CreateTaskInput, UpdateTaskInput } from "./model"

async function isProjectOwner(projectId: string, userId: string) {
    const [project] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
        .limit(1)

    return Boolean(project)
}


export const TaskService = {
    async getAllByProject(projectId: string, userId: string) {
        if (!(await isProjectOwner(projectId, userId))) return null;
        return db
            .select()
            .from(tasks)
            .where(eq(tasks.projectId, projectId))
            .orderBy(desc(tasks.createdAt))
    },

    async create(data: CreateTaskInput, projectId: string, userId: string) {
        if (!(await isProjectOwner(projectId, userId))) return null;

        const [created] = await db
            .insert(tasks)
            .values({
                title: data.title,
                description: data.description,
                priority: data.priority,
                dueDate: data.due_date,
                projectId
            })
            .returning();

        return created;
    },

    async update(idTask: string, projectId: string, data: UpdateTaskInput, userId: string) {
        if (!(await isProjectOwner(projectId, userId))) return null;

        const [updated] = await db
            .update(tasks)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(and(eq(tasks.projectId, projectId), (eq(tasks.id, idTask))))
            .returning()

        return updated;
    },

    async delete(id: string, projectId: string, userId: string) {
        if (!(await isProjectOwner(projectId, userId))) return null;

        const [deleted] = await db
            .delete(tasks)
            .where(and(eq(tasks.id, id), eq(tasks.projectId, projectId)))
            .returning()

        return deleted ?? null;
    }
}