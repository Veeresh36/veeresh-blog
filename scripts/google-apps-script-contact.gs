/**
 * Google Apps Script — Contact Form -> Google Sheet + Professional HTML Gmail Notification
 *
 * Setup / Update:
 * 1. Open your Apps Script project (script.google.com).
 * 2. Replace Code.gs with this code and click Save.
 * 3. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: New version -> Deploy.
 *    (Keeping the same deployment preserves your existing CONTACT_WEBHOOK_URL in Vercel.)
 */

const SHEET_ID = "17KAcY0s9vALxHPTHxvlF2nK-GMDebgA4a9_ovoS2uMY";
const NOTIFY_EMAIL = "veeresh.b.bashetti@gmail.com";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const ss = SHEET_ID
      ? SpreadsheetApp.openById(SHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Sheet1") || ss.getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp (IST)", "Name", "Email", "Topic", "Message", "Source"]);
    }

    const istTime = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "dd MMM yyyy, hh:mm a 'IST'"
    );

    const name = String(data.name || "Visitor").trim();
    const email = String(data.email || "").trim();
    const topic = String(data.topic || "General").trim();
    const message = String(data.message || "").trim();
    const source = String(data.source || "veereshbashetti.com/contact").trim();

    sheet.appendRow([istTime, name, email, topic, message, source]);

    const subject = `[veereshbashetti.com] ${topic} from ${name}`;
    const plainBody = [
      `New contact message on veereshbashetti.com`,
      ``,
      `Name:   ${name}`,
      `Email:  ${email || "-"}`,
      `Topic:  ${topic}`,
      `Time:   ${istTime}`,
      ``,
      `Message:`,
      message,
      ``,
      `Sheet: https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`,
    ].join("\n");

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email || "-");
    const safeTopic = escapeHtml(topic);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
    const safeTime = escapeHtml(istTime);
    const sheetUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;

    const htmlBody = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background-color:#FAF8F4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1A1612;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #EAE3D2;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="background:#1A1612;padding:20px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#FAF8F4;">
              Veeresh<span style="color:#E60023;">.</span>
            </td>
            <td align="right">
              <span style="display:inline-block;background:#E60023;color:#FFFFFF;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:5px 10px;border-radius:999px;">
                ${safeTopic}
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8A7D73;">
          New Contact Submission
        </p>
        <h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#1A1612;">
          Message from ${safeName}
        </h1>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FAF8F4;border:1px solid #EAE3D2;border-radius:12px;margin-bottom:22px;">
          <tr>
            <td style="padding:14px 18px;border-bottom:1px solid #EAE3D2;font-size:13px;">
              <strong style="color:#7A6E65;display:inline-block;width:72px;">From</strong>
              <span style="color:#1A1612;font-weight:600;">${safeName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 18px;border-bottom:1px solid #EAE3D2;font-size:13px;">
              <strong style="color:#7A6E65;display:inline-block;width:72px;">Email</strong>
              <a href="mailto:${safeEmail}" style="color:#E60023;text-decoration:none;font-weight:600;">${safeEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 18px;font-size:13px;">
              <strong style="color:#7A6E65;display:inline-block;width:72px;">Received</strong>
              <span style="color:#1A1612;">${safeTime}</span>
            </td>
          </tr>
        </table>

        <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8A7D73;">
          Message
        </p>
        <div style="background:#FFFFFF;border:1px solid #EAE3D2;border-left:4px solid #E60023;border-radius:10px;padding:16px 18px;font-size:15px;line-height:1.65;color:#1A1612;margin-bottom:24px;">
          ${safeMessage}
        </div>

        <table role="presentation" cellspacing="0" cellpadding="0">
          <tr>
            ${email ? `
            <td style="padding-right:10px;">
              <a href="mailto:${safeEmail}?subject=${encodeURIComponent("Re: " + topic + " — veereshbashetti.com")}" style="display:inline-block;background:#1A1612;color:#FAF8F4;text-decoration:none;font-size:13px;font-weight:600;padding:11px 20px;border-radius:999px;">
                Reply to ${safeName} →
              </a>
            </td>` : ""}
            <td>
              <a href="${sheetUrl}" style="display:inline-block;background:#FAF8F4;color:#1A1612;border:1px solid #D8CFC0;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:999px;">
                Open Google Sheet
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="background:#FAF8F4;border-top:1px solid #EAE3D2;padding:14px 28px;font-size:12px;color:#8A7D73;">
        Sent from <a href="https://www.veereshbashetti.com/contact" style="color:#1A1612;text-decoration:none;font-weight:600;">veereshbashetti.com/contact</a> · Saved to Google Sheets
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email || NOTIFY_EMAIL,
      subject,
      body: plainBody,
      htmlBody,
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
