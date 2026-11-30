import Elysia from "elysia";
import { betterAuthPlugin } from "../../shared/auth-middleware";
import { TaskModel } from "./model";
import { TaskService } from "./service";
import { auth } from "../../shared/auth";

export const TaskModule = new Elysia({ prefix: "/api/projects/:projectId/tasks" })
    .use(betterAuthPlugin)
    .get("/", async ({ user, params, status }) => {
        const data = await TaskService.getAllByProject(params.projectId, user.id);

        if (!data) return status(404, {
            message: "Project tidak ditemukan"
        })

        return data;
    }, {
        auth: true,
        params: TaskModel.projectParam
    })
    .post("/", async ({ body, user, params, set }) => {
        const data = await TaskService.create(body, params.projectId, user.id);

        set.status = 201;

        return {
            message: "Task berhasil dibuat!",
            data: data
        }
    }, {
        auth: true,
        body: TaskModel.createBody,
        params: TaskModel.projectParam
    })
    .put("/:taskId", async ({ user, body, params, status }) => {
        const update = await TaskService.update(params.taskId, params.projectId, body, user.id);

        if (!update) return status(404, {
            message: "Task tidak ditemukan"
        });


        return {
            message: "Task berhasil diupdate!",
            data: update
        }
    }, {
        auth: true,
        params: TaskModel.taskParam,
        body: TaskModel.updateBody
    })
    .delete("/:taskId", async({ user, params, status }) => {
        const deleted = await TaskService.delete(params.taskId, params.projectId, user.id)

        if (!deleted) return status(404, {
            message: "Task tidak ditemukan"
        })

        return {
            message: "Task berhasil dihapus!",
            data: deleted
        }
    }, {
        params: TaskModel.taskParam,
        auth: true
    })