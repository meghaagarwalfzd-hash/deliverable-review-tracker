const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// File path: deliverable-tracker/tracker.db
const dbPath = path.join(__dirname, 'tracker.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create Table
  db.run(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      repo_url TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      feedback TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Insert Demo Data (Only if table is empty)
  db.get("SELECT COUNT(*) AS count FROM submissions", (err, row) => {
    if (!err && row.count === 0) {
      const stmt = db.prepare(`
        INSERT INTO submissions (title, repo_url, summary, status, feedback) 
        VALUES (?, ?, ?, ?, ?)
      `);
      
      stmt.run(
        'Login Page Revamp',
        'https://github.com/launch-ed/login-revamp',
        'Redesigned login with OAuth support and responsive layout.',
        'Pending',
        ''
      );
      stmt.run(
        'Payment Gateway Integration',
        'https://github.com/launch-ed/payments',
        'Stripe integration with webhook handling.',
        'Approved',
        'Looks solid, well tested. Approved!'
      );
      stmt.run(
        'Dashboard Charts',
        'https://github.com/launch-ed/dashboard-charts',
        'Added line and bar charts for analytics dashboard.',
        'Changes Requested',
        'Please add loading states and handle empty data gracefully.'
      );
      stmt.finalize();
      console.log('✅ Demo data seeded successfully.');
    }
  });
});

module.exports = db;