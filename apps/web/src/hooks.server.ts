import { redirect } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import { PUBLIC_API_URL } from "$app/env/public";

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.user = null;
  event.locals.session = null;

  const cookie = event.request.headers.get("cookie");

  if (cookie) {
    try {
      const res = await event.fetch(`${PUBLIC_API_URL}/api/auth/get-session`, {
        headers: {
          cookie,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.user && data?.session) {
          event.locals.user = data.user;
          event.locals.session = data.session;
        }
      }
    } catch {
    }
  }

  const routeId = event.route.id;

  if (routeId?.startsWith("/(main)") && !event.locals.user) {
    redirect(303, "/login");
  }

  if (routeId?.startsWith("/(auth)") && event.locals.user) {
    redirect(303, "/dashboard");
  }

  return resolve(event);
};
