/**
 * Humboldt Home Buyers: saves each website lead to this Google Sheet and emails it.
 * Setup steps are in SETUP.md.
 */

// Who gets the lead emails. Separate several with commas.
// Leave empty to email the Google account that owns this script.
const NOTIFY_EMAIL = "";

const SHEET_NAME = "Leads";
const FIELDS = ["name", "phone", "address", "condition", "timeline", "utm_source", "utm_campaign", "utm_term", "gclid"];
const HEADERS = ["Received", "Name", "Phone", "Address", "Condition", "Timeline", "Source", "Campaign", "Keyword", "Google click ID", "Status"];

// Runs every time someone submits the website form.
function doPost(e) {
  try {
    const raw = JSON.parse(e.postData.contents);
    const lead = {};
    FIELDS.forEach(f => { lead[f] = String(raw[f] || "").trim().slice(0, 300); });

    if (!lead.name || !lead.address || lead.phone.replace(/\D/g, "").length < 10) {
      return reply({ ok: false, error: "missing fields" });
    }
    saveLead(lead);
    // The lead is already saved, so an email problem must not make the form look broken.
    try { emailLead(lead); } catch (err) { console.error("Email failed: " + err); }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "server error" });
  }
}

function saveLead(lead) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // stops two leads at the same moment from colliding
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = book.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date()].concat(FIELDS.map(f => asText(lead[f])), "New"));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

// Stops typed text such as "=IMPORTXML(...)" from running as a formula in the sheet.
function asText(v) {
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function emailLead(lead) {
  const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: to,
    subject: ("New house lead: " + lead.address).replace(/[\r\n]+/g, " "),
    body: [
      "Call now: " + lead.phone,
      "",
      "Name: " + lead.name,
      "Address: " + lead.address,
      "Condition: " + lead.condition,
      "Timeline: " + lead.timeline,
      "Source: " + (lead.utm_source || "not tracked"),
      "",
      "All leads: " + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    ].join("\n")
  });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor. It asks for permission, adds a test row and sends a test email.
function testLead() {
  const lead = { name: "TEST LEAD", phone: "707-555-0100", address: "123 Test St, Eureka", condition: "Needs some work", timeline: "Just looking at options", utm_source: "test", utm_campaign: "", utm_term: "", gclid: "" };
  saveLead(lead);
  emailLead(lead);
}
