const PHILSMS_API_URL = "https://dashboard.philsms.com/api/v3/sms/send"
const DEFAULT_ALLOWED_ORIGINS = ["https://kuwenta-app-nine.vercel.app"]
const MAX_SMS_PER_HOUR = 10
const MAX_SMS_PER_DAY = 30
const MAX_GLOBAL_SMS_PER_DAY = 200
const UPSTREAM_TIMEOUT_MS = 10_000
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function getAllowedOrigins(): string[] {
  const configured = Deno.env.get("ALLOWED_ORIGINS")
  if (configured) {
    return configured.split(",").map((o) => o.trim()).filter(Boolean)
  }
  return DEFAULT_ALLOWED_ORIGINS
}

function buildCorsContext(req: Request): {
  isAllowed: boolean
  hasOrigin: boolean
  headers: Record<string, string>
} {
  const origin = req.headers.get("Origin") || ""
  const hasOrigin = origin.length > 0
  const allowedOrigins = getAllowedOrigins()
  const isAllowed = !hasOrigin || allowedOrigins.includes(origin)

  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  }

  if (hasOrigin && isAllowed) {
    headers["Access-Control-Allow-Origin"] = origin
  }

  return { isAllowed, hasOrigin, headers }
}

function jsonResponse(body: Record<string, unknown>, status: number, corsHeaders: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

function sanitizeField(value: unknown, maxLen: number, fallback: string): string {
  const cleaned = String(value ?? "")
    .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen)
  return cleaned || fallback
}

function formatPeso(amount: number): string {
  return `PHP ${amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function buildReminderMessage(lang: string, customerName: string, storeName: string, balance: number): string {
  const formattedBalance = formatPeso(balance)
  if (lang === "en") {
    return `Hi ${customerName}, friendly reminder from ${storeName}: your current balance is ${formattedBalance}. Thank you!`
  }
  return `Magandang araw ${customerName}, paalala mula sa ${storeName}: ang iyong kasalukuyang balanse ay ${formattedBalance}. Salamat!`
}

// Native Deno runtime handling (No external imports required)
Deno.serve(async (req) => {
  const cors = buildCorsContext(req)

  if (req.method === "OPTIONS") {
    if (!cors.isAllowed) {
      return new Response("Forbidden", { status: 403, headers: cors.headers })
    }
    return new Response("ok", { headers: cors.headers })
  }

  if (!cors.isAllowed) {
    return jsonResponse({ error: "Origin not allowed." }, 403, cors.headers)
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, cors.headers)
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")
    const apiToken = Deno.env.get("PHILSMS_API_TOKEN")
    const senderId = Deno.env.get("PHILSMS_SENDER_ID") || "PhilSMS"

    if (!supabaseUrl || !supabaseAnonKey || !apiToken) {
      console.error("[send-sms] Missing required environment variables")
      return jsonResponse({ error: "SMS service is not configured." }, 500, cors.headers)
    }

    // 1. Verify caller authentication via Supabase Auth
    const authHeader = req.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return jsonResponse({ error: "Unauthorized." }, 401, cors.headers)
    }

    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        "Authorization": authHeader,
        "apikey": supabaseAnonKey,
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })

    if (!userResponse.ok) {
      return jsonResponse({ error: "Unauthorized." }, 401, cors.headers)
    }

    const user = await userResponse.json()
    if (!user?.id) {
      return jsonResponse({ error: "Unauthorized." }, 401, cors.headers)
    }

    // 2. Validate request payload
    const body = await req.json().catch(() => null)
    const customerId = typeof body?.customerId === "string" ? body.customerId.trim() : ""
    const lang = body?.lang === "en" ? "en" : "fil"

    if (!customerId || !UUID_REGEX.test(customerId)) {
      return jsonResponse({ error: "Valid customerId is required." }, 400, cors.headers)
    }

    // 3. Look up customer details using caller's JWT so RLS enforces ownership
    const customerResponse = await fetch(
      `${supabaseUrl}/rest/v1/customers?id=eq.${encodeURIComponent(customerId)}&select=id,name,phone&limit=1`,
      {
        headers: {
          "Authorization": authHeader,
          "apikey": supabaseAnonKey,
          "Accept": "application/json",
        },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      }
    )

    if (!customerResponse.ok) {
      console.error("[send-sms] Failed to fetch customer:", customerResponse.status)
      return jsonResponse({ error: "Unable to verify customer." }, 500, cors.headers)
    }

    const customers = await customerResponse.json()
    const customer = Array.isArray(customers) ? customers[0] : null
    if (!customer) {
      return jsonResponse({ error: "Customer not found." }, 404, cors.headers)
    }

    if (!customer.phone) {
      return jsonResponse({ error: "Customer does not have a phone number." }, 400, cors.headers)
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
        cors.headers
      )
    }

    // 4. Compute verified customer balance server-side from transactions (RLS scoped)
    const txResponse = await fetch(
      `${supabaseUrl}/rest/v1/transactions?customer_id=eq.${encodeURIComponent(customerId)}&select=type,amount`,
      {
        headers: {
          "Authorization": authHeader,
          "apikey": supabaseAnonKey,
          "Accept": "application/json",
        },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      }
    )

    if (!txResponse.ok) {
      console.error("[send-sms] Failed to fetch transactions:", txResponse.status)
      return jsonResponse({ error: "Unable to verify customer balance." }, 500, cors.headers)
    }

    const transactions = await txResponse.json()
    let balance = 0
    if (Array.isArray(transactions)) {
      for (const tx of transactions) {
        const amt = Number(tx?.amount) || 0
        if (tx?.type === "debt") balance += amt
        else if (tx?.type === "payment") balance -= amt
      }
    }
    balance = Math.max(0, Math.round(balance * 100) / 100)

    if (balance <= 0) {
      return jsonResponse(
        { error: "Customer has no outstanding balance to remind." },
        400,
        cors.headers
      )
    }

    // 5. Atomically reserve SMS quota BEFORE calling PhilSMS (eliminates TOCTOU race & fail-open)
    const quotaResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/reserve_sms_quota`, {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "apikey": supabaseAnonKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        p_customer_id: customer.id,
        p_hourly_limit: MAX_SMS_PER_HOUR,
        p_daily_limit: MAX_SMS_PER_DAY,
        p_global_daily_limit: MAX_GLOBAL_SMS_PER_DAY,
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })

    if (!quotaResponse.ok) {
      console.error("[send-sms] Quota reservation RPC failed:", quotaResponse.status)
      return jsonResponse({ error: "SMS rate-limit check unavailable." }, 503, cors.headers)
    }

    const quotaResult = await quotaResponse.json()
    if (!quotaResult?.allowed) {
      const reason = quotaResult?.reason
      if (reason === "hourly_limit") {
        return jsonResponse(
          { error: "Hourly SMS limit reached. Please wait before sending more messages." },
          429,
          cors.headers
        )
      }
      if (reason === "daily_limit") {
        return jsonResponse(
          { error: "Daily SMS limit reached. Please try again tomorrow." },
          429,
          cors.headers
        )
      }
      if (reason === "global_limit") {
        return jsonResponse(
          { error: "SMS service daily capacity reached. Please try again tomorrow." },
          503,
          cors.headers
        )
      }
      return jsonResponse({ error: "Unable to authorize SMS send." }, 403, cors.headers)
    }

    // 6. Build server-side templated reminder message (prevents free-text SMS relay abuse)
    const customerName = sanitizeField(customer.name, 60, "Suki")
    const storeName = sanitizeField(user.user_metadata?.store_name, 60, "Kuwenta Store")
    const message = buildReminderMessage(lang, customerName, storeName, balance)

    // 7. Send SMS via PhilSMS with strict timeout and sanitized error reporting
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
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })

    const responseText = await philsmsResponse.text()
    let result: Record<string, unknown>

    try {
      result = JSON.parse(responseText)
    } catch {
      result = { message: responseText || "Empty response" }
    }

    if (!philsmsResponse.ok || (result.status && result.status !== "success")) {
      console.error("[send-sms] Upstream provider error:", philsmsResponse.status, result)
      return jsonResponse({ error: "Unable to send SMS right now." }, 502, cors.headers)
    }

    return jsonResponse({ status: "success" }, 200, cors.headers)
  } catch (error) {
    console.error("[send-sms] Unhandled error:", error)
    return jsonResponse({ error: "Internal server error." }, 500, cors.headers)
  }
})
