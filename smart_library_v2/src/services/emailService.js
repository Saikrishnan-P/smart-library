import emailjs from "@emailjs/browser";

// ─────────────────────────────────────────────────────────────────────────────
// EmailJS Configuration
// 1. Sign up free at https://www.emailjs.com  (200 emails/month free)
// 2. Create an Email Service (Gmail / Outlook / Yahoo)
// 3. Create an Email Template with these variables:
//      {{to_email}}  {{subject}}  {{message}}  {{from_name}}
// 4. Replace the three values below with your own credentials
// ─────────────────────────────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID  = "service_wq4g6lm";
const EMAILJS_TEMPLATE_ID = "template_fhponm2";
const EMAILJS_PUBLIC_KEY  = "00cazITmHIQdosKeK";

let _initialized = false;

function ensureInit() {
  if (!_initialized) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
    _initialized = true;
  }
}

/**
 * Send an email via EmailJS.
 * Falls back to a console log when credentials are not yet configured.
 * @returns {Promise<boolean>} true on success, false on failure
 */
export async function sendEmail(to, subject, body) {
  // Guard: if the developer hasn't replaced the placeholder values yet,
  // just log to console so the rest of the app keeps working.
  if (
    EMAILJS_SERVICE_ID  === "YOUR_SERVICE_ID"  ||
    EMAILJS_TEMPLATE_ID === "YOUR_TEMPLATE_ID" ||
    EMAILJS_PUBLIC_KEY  === "YOUR_PUBLIC_KEY"
  ) {
    console.log(
      `%c📧 EMAIL (demo – configure EmailJS to send for real)\n` +
      `To: ${to}\nSubject: ${subject}\nBody: ${body}`,
      "color:#0F6E56;font-weight:bold"
    );
    return false;
  }

  try {
    ensureInit();
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email  : to,
      subject   : subject,
      message   : body,
      from_name : "LibraryAI System",
    });
    console.log(`✅ Email sent to ${to}`);
    return true;
  } catch (err) {
    console.error("EmailJS error:", err);
    return false;
  }
}
