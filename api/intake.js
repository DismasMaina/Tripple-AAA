const SUPABASE_URL = process.env.SUPABASE_URL || "https://viigieyhpeazutadspoc.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_a73EJmSBWKITFH4HukIpew_E4usQW9y";
const TABLES = new Set(["enquiries", "bookings"]);

module.exports = async function intake(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ code: "METHOD_NOT_ALLOWED" });
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > 16_384) {
    return res.status(413).json({ code: "PAYLOAD_TOO_LARGE" });
  }

  const { table, payload } = req.body || {};
  if (!TABLES.has(table) || !payload || typeof payload !== "object" || Array.isArray(payload)) {
    return res.status(400).json({ code: "INVALID_REQUEST" });
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error("Supabase intake rejected a request", {
        table,
        status: response.status,
        code: error.code
      });
      return res.status(response.status).json({ code: error.code || "DATABASE_REJECTED" });
    }

    return res.status(201).end();
  } catch (error) {
    console.error("Supabase intake request failed", {
      table,
      name: error && error.name
    });
    return res.status(503).json({ code: "DATABASE_UNAVAILABLE" });
  }
};
