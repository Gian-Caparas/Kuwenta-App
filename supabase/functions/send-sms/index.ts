const PHILSMS_API_URL = "https://dashboard.philsms.com/api/v3/sms/send"
const MAX_MESSAGE_LENGTH = 480
const MAX_SMS_PER_HOUR = 10
const MAX_SMS_PER_DAY = 30
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function getAllowedOrigins(): string[] {
  const configured = Deno.env.get("ALLOWED_ORIGINS")
  if (configured) {
    return configured.split(",").map((o) => o.trim()).filter(Boolean)
  }
  return ["http://localhost:5173", "http://127.0.0.1:5173"]
}

function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || ""
  const allowedOrigins = getAllowedOrigins()
  const isAllowed =
    allowedOrigins.includes(origin) ||
    (!Deno.env.get("ALLOWED_ORIGINS") && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin))

  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : allowedOrigins[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  }
}

function jsonResponse(body: Record<string, unknown>, status: number, corsHeaders: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

// Native Deno runtime handling (No imports required)
Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req)

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, corsHeaders)
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")
    const apiToken = Deno.env.get("PHILSMS_API_TOKEN")
    const senderId = Deno.env.get("PHILSMS_SENDER_ID") || "PhilSMS"

    if (!supabaseUrl || !supabaseAnonKey || !apiToken) {
      console.error("[send-sms] Missing required environment variables")
      return jsonResponse({ error: "SMS service is not configured." }, 500, corsHeaders)
    }

    // 1. Verify caller authentication via Supabase Auth
    const authHeader = req.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders)
    }

    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        "Authorization": authHeader,
        "apikey": supabaseAnonKey,
      },
    })

    if (!userResponse.ok) {
      return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders)
    }

    const user = await userResponse.json()
    if (!user?.id) {
      return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders)
    }

    // 2. Validate request payload
    const body = await req.json().catch(() => null)
    const customerId = typeof body?.customerId === "string" ? body.customerId.trim() : ""
    const message = typeof body?.message === "string" ? body.message.trim() : ""

    if (!customerId || !UUID_REGEX.test(customerId)) {
      return jsonResponse({ error: "Valid customerId is required." }, 400, corsHeaders)
    }

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return jsonResponse(
        { error: `Message is required and must be at most ${MAX_MESSAGE_LENGTH} characters.` },
        400,
        corsHeaders
      )
    }

    // 3. Look up customer phone using caller's JWT so RLS enforces ownership
    const customerResponse = await fetch(
      `${supabaseUrl}/rest/v1/customers?id=eq.${encodeURIComponent(customerId)}&select=id,phone&limit=1`,
      {
        headers: {
          "Authorization": authHeader,
          "apikey": supabaseAnonKey,
          "Accept": "application/json",
        },
      }
    )

    if (!customerResponse.ok) {
      console.error("[send-sms] Failed to fetch customer:", customerResponse.status)
      return jsonResponse({ error: "Unable to verify customer." }, 500, corsHeaders)
    }

    const customers = await customerResponse.json()
    const customer = Array.isArray(customers) ? customers[0] : null
    if (!customer) {
      return jsonResponse({ error: "Customer not found." }, 404, corsHeaders)
    }

    if (!customer.phone) {
      return jsonResponse({ error: "Customer does not have a phone number." }, 400, corsHeaders)
    }

    const phone = String(customer.phone).replace(/[\s-]/g, "")
    const normalizedRecipient = phone.startsWith("09")
      ? `63${phone.substring(1)}`
      : phone.startsWith("+639")
        ? phone.substring(1)
        : phone

    if (!/^639\d{9}$/.test(normalizedRecipient)) {
      return jsonResponse(
        { error: "Customer phone must be a valid Philippine mobile number." },
        400,
        corsHeaders
      )
    }

    // 4. Per-user rate limiting via sms_logs (RLS scoped to caller)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()

    const logsResponse = await fetch(
      `${supabaseUrl}/rest/v1/sms_logs?select=created_at&created_at=gte.${encodeURIComponent(oneDayAgo)}&order=created_at.desc&limit=${MAX_SMS_PER_DAY}`,
      {
        headers: {
          "Authorization": authHeader,
          "apikey": supabaseAnonKey,
          "Accept": "application/json",
        },
      }
    )

    if (logsResponse.ok) {
      const recentLogs = await logsResponse.json()
      if (Array.isArray(recentLogs)) {
        if (recentLogs.length >= MAX_SMS_PER_DAY) {
          return jsonResponse(
            { error: "Daily SMS limit reached. Please try again tomorrow." },
            429,
            corsHeaders
          )
        }
        const hourlyCount = recentLogs.filter((l) => l.created_at >= oneHourAgo).length
        if (hourlyCount >= MAX_SMS_PER_HOUR) {
          return jsonResponse(
            { error: "Hourly SMS limit reached. Please wait before sending more messages." },
            429,
            corsHeaders
          )
        }
      }
    } else {
      console.error("[send-sms] Rate-limit table lookup failed:", logsResponse.status)
      return jsonResponse({ error: "SMS rate-limit check unavailable." }, 503, corsHeaders)
    }

    // 5. Send SMS via PhilSMS
    const philsmsResponse = await fetch(PHILSMS_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiToken}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        recipient: normalizedRecipient,
        sender_id: senderId,
        type: "plain",
        message,
      }),
    })

    const responseText = await philsmsResponse.text()
    let result: Record<string, unknown>

    try {
      result = JSON.parse(responseText)
    } catch {
      result = { message: responseText || "PhilSMS returned an empty response." }
    }

    if (!philsmsResponse.ok || (result.status && result.status !== "success")) {
      return jsonResponse(
        {
          error: (result.message as string) || (result.error as string) || "SMS provider request failed.",
          upstream_status: philsmsResponse.status,
        },
        502,
        corsHeaders
      )
    }

    // 6. Record successful SMS send for rate limiting & audit trail
    const logInsert = await fetch(`${supabaseUrl}/rest/v1/sms_logs`, {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "apikey": supabaseAnonKey,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
      },
      body: JSON.stringify({
        user_id: user.id,
        customer_id: customer.id,
      }),
    })

    if (!logInsert.ok) {
      console.error("[send-sms] Failed to write sms_logs:", logInsert.status)
    }

    return jsonResponse({ status: "success" }, 200, corsHeaders)
  } catch (error) {
    console.error("[send-sms] Unhandled error:", error)
    return jsonResponse({ error: "Internal server error." }, 500, corsHeaders)
  }
})
