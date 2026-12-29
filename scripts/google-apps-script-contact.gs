/**
 * Google Apps Script — Contact Form -> Google Sheet + Gmail Notification
 *
 * Setup (takes ~2 minutes):
 * 1. Create a new Google Sheet (e.g., "veereshbashetti.com Contact Messages").
 * 2. Open Extensions -> Apps Script, paste this code, and Save.
 * 3. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Copy the Web app URL and add it in Vercel:
 *      Project Settings -> Environment Variables -> CONTACT_WEBHOOK_URL
 * 5. Redeploy Vercel so /api/contact uses CONTACT_WEBHOOK_URL.
 */

const NOTIFY_EMAIL = "veeresh.b.bashetti@gmail.com";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp (IST)", "Name", "Email", "Topic", "Message", "Source"]);
    }

    const istTime = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "yyyy-MM-dd HH:mm:ss"
    );

    sheet.appendRow([
      istTime,
      data.name || "",
      data.email || "",
      data.topic || "General",
      data.message || "",
      data.source || "veereshbashetti.com/contact",
    ]);

    const subject = `[veereshbashetti.com] ${data.topic || "Contact"} from ${data.name || "Visitor"}`;
    const body = [
      `New contact message received on veereshbashetti.com`,
      ``,
      `Name:    ${data.name || "-"}`,
      `Email:   ${data.email || "-"}`,
      `Topic:   ${data.topic || "General"}`,
      `Time:    ${istTime} IST`,
      ``,
      `Message:`,
      data.message || "",
    ].join("\n");

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: data.email || NOTIFY_EMAIL,
      subject,
      body,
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
