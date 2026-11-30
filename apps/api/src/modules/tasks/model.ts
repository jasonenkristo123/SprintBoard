import { t, type Static } from "elysia";

export const TaskModel = {
    createBody: t.Object({
        title: t.String({ minLength: 1, maxLength: 255 }),
        description: t.String({ minLength: 1, maxLength: 255 }),
        priority: t.Union([
            t.Literal("low"),
            t.Literal("medium"),
            t.Literal("high")
        ]),
        due_date: t.Optional(t.String({ format: "date" })),
    }),

    updateBody: t.Object({
        title: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
        description: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
        priority: t.Optional(t.Union([
            t.Literal("low"),
            t.Literal("medium"),
            t.Literal("high")
        ])),
        due_date: t.Optional(t.String({ format: "date" })),
        status: t.Optional(t.Union([
            t.Literal("todo"),
            t.Literal("in_progress"),
            t.Literal("done"),
        ]))
    }),

    projectParam: t.Object({
        projectId: t.String({ format: "uuid" })
    }),

    taskParam: t.Object({
        projectId: t.String({ format: "uuid" }),
        taskId: t.String({ format: "uuid" })
    })
}

export type CreateTaskInput = Static<typeof TaskModel.createBody>
export type UpdateTaskInput = Static<typeof TaskModel.updateBody>