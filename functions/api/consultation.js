const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  const allowedOrigins = new Set(["https://vaynex.online", "https://www.vaynex.online"]);
  if (!origin || !allowedOrigins.has(origin)) return json({ error: "Request origin not allowed." }, 403);
  if (!env.RESEND_API_KEY) return json({ error: "Email service is not configured yet. Please try again later." }, 503);
  let data;
  try { data = await request.json(); } catch { return json({ error: "Invalid form submission." }, 400); }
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
  if (!time || time.length > 30) return json({ error: "Please choose a preferred time." }, 400);
  if (business.length > 120 || topic.length > 500) return json({ error: "One of your answers is too long." }, 400);
  const rows = [
    ["Name", name], ["Email", email], ["Phone number", phone], ["Business / brand", business || "Not provided"],
    ["Preferred date", date], ["Preferred time (IST)", time], ["Discussion topic", topic || "Not provided"]
  ];
  const tableRows = rows.map(([label, value]) => "<tr><td style=\"border-bottom:1px solid #eee\"><strong>" + escapeHtml(label) + "</strong></td><td style=\"border-bottom:1px solid #eee\">" + escapeHtml(value) + "</td></tr>").join("");
  const emailHtml = "<div style=\"font-family:Arial,sans-serif;color:#21182d;line-height:1.6\"><h2>New VAYNEX consultation request</h2><table cellpadding=\"8\" cellspacing=\"0\" style=\"border-collapse:collapse\">" + tableRows + "</table></div>";
  const resendResponse = await fetch("https://api.resend.com/emails", {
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
  if (!resendResponse.ok) return json({ error: "We couldn't send your request right now. Please try again shortly." }, 502);
  return json({ ok: true });
}
