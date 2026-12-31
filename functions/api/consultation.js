const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const allowedOrigins = new Set(["https://vaynex.online", "https://www.vaynex.online"]);
  if (origin !== url.origin || !allowedOrigins.has(origin)) return json({ error: "Request origin not allowed." }, 403);
  if (!env.RESEND_API_KEY) return json({ error: "Email service is not configured yet. Please try again later." }, 503);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return json({error:"Expected JSON."},415);
  const limit = 16384;
  const tooLarge = () => json({error:"Request too large."},413);
  if (Number(request.headers.get("content-length")) > limit) return tooLarge();
  let data;
  try {
    const reader = request.body.getReader();
    const bytes = new Uint8Array(limit);
    let length = 0;
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      if (length + value.length > limit) {
        reader.cancel().catch(() => {});
        return tooLarge();
      }
      bytes.set(value,length);
      length += value.length;
    }
    data = JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,length)));
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        Object.values(data).some(v => typeof v !== "string" || /[\x00-\x1f\x7f]/.test(v)))
      return json({error:"Invalid fields."},400);
  } catch { return json({ error: "Invalid form submission." }, 400); }
  if (data.website) return json({ ok: true });
  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim();
  const business = String(data.business || "").trim();
  const phone = String(data.phone || "").trim();
  const date = String(data.date || "").trim();
  const time = String(data.time || "").trim();
  const topic = String(data.topic || "").trim();
  if (!name || name.length > 100) return json({ error: "Please enter a valid name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Please enter a valid email address." }, 400);
  if (!/^\+?[0-9][0-9\s().-]{7,19}$/.test(phone) || phone.replace(/\D/g, "").length < 8 || phone.replace(/\D/g, "").length > 15) return json({ error: "Please enter a valid phone number, including your country code. +91 is preferred." }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Please choose a valid preferred date." }, 400);
  const day = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date)
    return json({error:"Choose a valid date."},400);
  if (!/^(?:1[01]:00 AM|(?:12|[1-7]):00 PM)$/.test(time)) return json({ error: "Please choose a preferred time." }, 400);
  if (business.length > 120 || topic.length > 500) return json({ error: "One of your answers is too long." }, 400);
  const token = data["cf-turnstile-response"];
  const failed = () => json({error:"Verification failed. Please try again."},403);
  if (!token || token.length > 2048) return failed();
  const unavailable = () => json({error:"Verification unavailable. Please retry or email VAYNEX."},503);
  if (!env.TURNSTILE_SECRET) return unavailable();
  try {
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method:"POST", signal:AbortSignal.timeout(8000),
      body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token})
    });
    if (!check.ok) return unavailable();
    const result = await check.json();
    if (result.success !== true || result.hostname !== url.hostname ||
        result.action !== "consultation") return failed();
  } catch { return unavailable(); }
  const rows = [
    ["Name", name], ["Email", email], ["Phone number", phone], ["Business / brand", business || "Not provided"],
    ["Preferred date", date], ["Preferred time (IST)", time], ["Discussion topic", topic || "Not provided"]
  ];
  const tableRows = rows.map(([label, value]) => "<tr><td style=\"border-bottom:1px solid #eee\"><strong>" + escapeHtml(label) + "</strong></td><td style=\"border-bottom:1px solid #eee\">" + escapeHtml(value) + "</td></tr>").join("");
  const emailHtml = "<div style=\"font-family:Arial,sans-serif;color:#21182d;line-height:1.6\"><h2>New VAYNEX consultation request</h2><table cellpadding=\"8\" cellspacing=\"0\" style=\"border-collapse:collapse\">" + tableRows + "</table></div>";
  let resendResponse;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
    signal: AbortSignal.timeout(10000),
    method: "POST",
    headers: { "Authorization": "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "VAYNEX Consultations <consultations@vaynex.online>",
      to: ["vaynex.online@gmail.com"],
      reply_to: email,
      subject: "New consultation request — " + name,
      html: emailHtml
    })
  });
  } catch { return json({error:"Email service unavailable. Please try again later."},503); }
  if (!resendResponse.ok) return json({ error: "We couldn't send your request right now. Please try again shortly." }, 502);
  return json({ ok: true });
}
