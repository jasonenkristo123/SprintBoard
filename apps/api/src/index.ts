import Elysia from "elysia";
import { cors } from "@elysia/cors"
import swagger from "@elysiajs/swagger";
import { betterAuthPlugin } from "./shared/auth-middleware";
import { projectsModule } from "./modules/project";
import { TaskModule } from "./modules/tasks";
import { DashboardModule } from "./modules/dashboard";

const app = new Elysia()
    .use(cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization"],
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }))
    .use(swagger({ path: "/docs" }))
    .use(betterAuthPlugin)
    .use(TaskModule)
    .use(projectsModule)
    .use(DashboardModule)
    .listen(3000)

    console.log(`running on localhost:${3000}`)

export type APP = typeof app;
