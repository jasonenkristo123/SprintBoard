import { count, eq } from "drizzle-orm"
import { db } from "../../db"
import { projects, tasks, } from "../../db/schema"


export const DashboardService = {
    async getSummary(userId: string) {
        const projectRows = await db
            .select({
                status: projects.status,
                total: count()
            })
            .from(projects)
            .where(eq(projects.userId, userId))
            .groupBy(projects.status)

        const taskRows = await db
            .select({
                status: tasks.status,
                total: count()
            })
            .from(tasks)
            .innerJoin(projects, eq(tasks.projectId, projects.id))
            .where(eq(projects.userId, userId))
            .groupBy(tasks.status)

        
        const projectStats = {
            active: 0,
            completed: 0,
            archived: 0
        }

        for (const row of projectRows) {
            projectStats[row.status] = row.total
        }

        const tasksStats = {
            todo: 0,
            in_progress: 0,
            done: 0
        }

        for (const row of taskRows) {
            tasksStats[row.status] = row.total
        }

        const totalProjects = projectStats.active + projectStats.archived + projectStats.completed;
        const totalTasks = tasksStats.done + tasksStats.in_progress + tasksStats.todo;
        const totalInProgressTasks = tasksStats.in_progress;
        const totalDoneTasks = tasksStats.done;
        const completionTasks = totalTasks === 0 ? 0 : Math.round((tasksStats.done / totalTasks) * 100);

        return {
            totalProjects,
            totalTasks,
            totalInProgressTasks,
            totalDoneTasks,
            completionTasks
        }
    }
}