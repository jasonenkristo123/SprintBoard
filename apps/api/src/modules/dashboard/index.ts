import Elysia from "elysia";
import { betterAuthPlugin } from "../../shared/auth-middleware";
import { DashboardService } from "./service";


export const DashboardModule = new Elysia({ prefix: '/api/dashboard' })
    .use(betterAuthPlugin)
    .get('/summary', async ({ user, status }) => {
        const res = await DashboardService.getSummary(user.id);

        if (!res) {
            return status(404, {
                message: 'No data found. Please try again later.'
            })
        }

        return {
            res
        }
    }, {
        auth: true
    })