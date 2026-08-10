import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

type CallbackItem = { Name?: string; Value?: string | number };
type MpesaPayload = {
  Body?: {
    stkCallback?: {
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: CallbackItem[] };
    };
  };
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const expectedToken = Deno.env.get("MPESA_CALLBACK_TOKEN");
  const suppliedToken = new URL(request.url).searchParams.get("token");
  if (!expectedToken || suppliedToken !== expectedToken) return json({ error: "Unauthorized" }, 401);

  const payload = await request.json() as MpesaPayload;
  const callback = payload.Body?.stkCallback;
  if (!callback?.CheckoutRequestID) return json({ error: "Invalid callback payload" }, 400);

  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, secretKeys.default);
  const items = callback.CallbackMetadata?.Item || [];
  const metadata = Object.fromEntries(items.filter((item) => item.Name).map((item) => [item.Name!, item.Value]));
  const successful = callback.ResultCode === 0;

  const { error } = await supabase
    .from("lease_payments")
    .update({
      status: successful ? "paid" : "reversed",
      paid_at: successful ? new Date().toISOString() : null,
      provider_receipt: metadata.MpesaReceiptNumber ? String(metadata.MpesaReceiptNumber) : null,
      method: "M-Pesa",
      notes: callback.ResultDesc || null
    })
    .eq("external_reference", callback.CheckoutRequestID);

  if (error) {
    console.error("M-Pesa callback update failed", error.message);
    return json({ error: "Payment update failed" }, 500);
  }

  return json({ ResultCode: 0, ResultDesc: "Accepted" });
});
