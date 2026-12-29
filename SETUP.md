# Connect the lead form to Google Sheets and email

Use the Google account that should own the leads.

1. In your browser, go to sheets.new. Name the sheet "Humboldt Home Buyers Leads".
2. In that sheet's top menu, click Extensions, then Apps Script.
3. In the Apps Script editor, delete everything in Code.gs. Paste in all of lead-form.gs.
4. To send leads to someone else, put their address between the quotes on the NOTIFY_EMAIL line. Click the save icon.
5. In the toolbar, pick testLead from the function dropdown and click Run. Approve the permissions. Google may warn that the app is unverified, because you just wrote it: click Advanced, then continue.
6. Check for a TEST LEAD row in the "Leads" tab and a test email.
7. Top right of the editor: Deploy, New deployment, gear icon, Web app. Set "Execute as" to Me and "Who has access" to Anyone. Click Deploy.
8. Copy the Web app URL. It ends in /exec.
9. In index.html, find FORM_ENDPOINT = "" near the bottom and paste the URL between the quotes.
10. Open the page, send one lead yourself, and confirm the row and the email.

If you edit the script later: Deploy, Manage deployments, pencil icon, Version: New version, Deploy. The URL stays the same.
