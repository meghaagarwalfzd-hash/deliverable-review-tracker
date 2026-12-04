# Short Test Log - Deliverable Review Tracker

This document shows the tests performed to verify the application's functionality according to the project requirements.

## 1. Invalid GitHub URL Rejection
- **Test:** Tried to submit a form with the URL `https://google.com` and `https://github.com/justusername`.
- **Result:** The system successfully rejected the input and displayed the error: *"Valid GitHub repository URL is required."* (PASS)

## 2. Feedback Required for "Changes Requested"
- **Test:** Clicked "Request Changes" without typing any feedback in the text box.
- **Result:** The system blocked the action and showed the error: *"Feedback is required (min 5 characters) to request changes."* (PASS)

## 3. Saving an Approval
- **Test:** Clicked the "Approve" button on a pending submission.
- **Result:** The status instantly changed to "Approved" and the item moved to the "All Submissions" list with a green badge. (PASS)

## 4. Data Persistence After Restart
- **Test:** Stopped the server (`⌃ + C`), restarted it (`npm start`), and refreshed the browser.
- **Result:** All previously saved records and statuses were retained successfully from the SQLite database. (PASS)

---

## Bug Found & Fixed During Development

**The Bug:** 
Initially, the Node.js server failed to start and threw a `MODULE_NOT_FOUND` error.

**The Cause:** 
I had accidentally saved the backend files as `server.json` and `database.json` instead of `.js`.

**The Fix:** 
I renamed both files to `server.js` and `database.js` in VS Code. After ensuring the `require('./database')` import in `server.js` matched the new filename, the server started perfectly.