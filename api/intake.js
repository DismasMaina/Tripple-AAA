const SUPABASE_URL = process.env.SUPABASE_URL || "https://viigieyhpeazutadspoc.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_a73EJmSBWKITFH4HukIpew_E4usQW9y";
const TABLES = new Set(["enquiries", "bookings"]);
const ENQUIRY_TYPES = new Set(["driver", "owner", "contact"]);
const REFERENCE_PATTERN = /^[A-Z]{3,4}-[0-9]{7,}$/;
const PHONE_PATTERN = /^[+0-9()\s-]{7,32}$/;

function text(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

function validEmail(value) {
  return value == null || value === "" || (text(value, 5, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
}

function isPlainObject(value) {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function validDetails(value) {
  return isPlainObject(value) && Buffer.byteLength(JSON.stringify(value), "utf8") <= 12_000;
}

function validate(table, payload) {
  if (table === "enquiries") {
    const allowed = new Set(["reference", "type", "name", "phone", "email", "status", "details", "submitted_at"]);
    const keysAllowed = Object.keys(payload).every((key) => allowed.has(key));
    return keysAllowed
      && REFERENCE_PATTERN.test(payload.reference || "")
      && ENQUIRY_TYPES.has(payload.type)
      && payload.status === "new"
      && text(payload.name, 2, 120)
      && PHONE_PATTERN.test(payload.phone || "")
      && validEmail(payload.email)
      && validDetails(payload.details);
  }

  const allowed = new Set(["reference", "customer", "phone", "vehicle_registration", "service", "booking_date", "status", "details"]);
  const keysAllowed = Object.keys(payload).every((key) => allowed.has(key));
  const date = new Date(`${payload.booking_date || ""}T12:00:00Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return keysAllowed
    && REFERENCE_PATTERN.test(payload.reference || "")
    && payload.status === "pending"
    && text(payload.customer, 2, 120)
    && PHONE_PATTERN.test(payload.phone || "")
    && text(payload.vehicle_registration, 2, 32)
    && text(payload.service, 2, 120)
    && !Number.isNaN(date.valueOf())
    && date >= today
    && validDetails(payload.details);
}

module.exports = async function intake(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ code: "METHOD_NOT_ALLOWED" });
  }

  if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
    return res.status(415).json({ code: "JSON_REQUIRED" });
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > 16_384) {
    return res.status(413).json({ code: "PAYLOAD_TOO_LARGE" });
  }

  const { table, payload } = req.body || {};
  if (!TABLES.has(table) || !payload || typeof payload !== "object" || Array.isArray(payload)) {
    return res.status(400).json({ code: "INVALID_REQUEST" });
  }

  if (!validate(table, payload)) {
    return res.status(422).json({ code: "VALIDATION_FAILED" });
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
