import "@supabase/functions-js/edge-runtime.d.ts";

type Notification = {
  reference: string;
  type: "driver" | "owner" | "garage" | "contact";
  name: string;
  phone: string;
  summary?: string;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const expectedToken = Deno.env.get("NOTIFICATION_WEBHOOK_TOKEN");
  const suppliedToken = request.headers.get("x-webhook-token");
  if (!expectedToken || suppliedToken !== expectedToken) return json({ error: "Unauthorized" }, 401);

  const notification = await request.json() as Notification;
  if (!notification.reference || !notification.type || !notification.name || !notification.phone) {
    return json({ error: "Missing required notification fields" }, 400);
  }

  const destination = Deno.env.get("NOTIFICATION_WEBHOOK_URL");
  if (!destination) {
    console.log("Notification integration not configured", notification.reference);
    return json({ queued: false, reason: "Provider not configured" }, 202);
  }

  const response = await fetch(destination, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      source: "tripple-aaa",
      message: `New ${notification.type} request ${notification.reference} from ${notification.name} (${notification.phone}).`,
      data: notification
    })
  });

  if (!response.ok) {
    console.error("Notification provider failed", response.status);
    return json({ error: "Notification provider failed" }, 502);
  }

  return json({ delivered: true });
});
