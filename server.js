const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Validation Function ---
function validateSubmission(body) {
  const errors = [];
  const { title, repo_url, summary } = body || {};

  if (!title || title.trim().length < 3) {
    errors.push('Title is required (min 3 characters).');
  }
  if (title && title.length > 120) {
    errors.push('Title must be under 120 characters.');
  }

  const githubRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+\/?$/i;
  if (!repo_url || !githubRegex.test(repo_url.trim())) {
    errors.push('Valid GitHub repository URL is required.');
  }

  if (!summary || summary.trim().length < 10) {
    errors.push('Summary is required (min 10 characters).');
  }
  if (summary && summary.length > 500) {
    errors.push('Summary must be under 500 characters.');
  }

  return errors;
}

// --- 1. CREATE Submission ---
app.post('/api/submissions', (req, res) => {
  const errors = validateSubmission(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const { title, repo_url, summary } = req.body;
  const sql = `INSERT INTO submissions (title, repo_url, summary, status, feedback) VALUES (?, ?, ?, 'Pending', '')`;

  db.run(sql, [title.trim(), repo_url.trim(), summary.trim()], function (err) {
    if (err) return res.status(500).json({ error: 'Database error.' });
    
    db.get(`SELECT * FROM submissions WHERE id = ?`, [this.lastID], (err, row) => {
      if (err) return res.status(500).json({ error: 'Error fetching new record.' });
      res.status(201).json(row);
    });
  });
});

// --- 2. LIST Submissions ---
app.get('/api/submissions', (req, res) => {
  const sql = `SELECT * FROM submissions ORDER BY datetime(created_at) DESC, id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    res.json(rows);
  });
});

// --- 3. REVIEW Submission ---
app.patch('/api/submissions/:id/review', (req, res) => {
  const id = Number(req.params.id);
  const { status, feedback } = req.body || {};
  const allowedStatuses = ['Approved', 'Changes Requested'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ errors: ['Status must be Approved or Changes Requested.'] });
  }

  if (status === 'Changes Requested' && (!feedback || feedback.trim().length < 5)) {
    return res.status(400).json({ errors: ['Feedback is required (min 5 chars) for changes.'] });
  }

  const cleanFeedback = feedback ? feedback.trim() : '';
  const sql = `UPDATE submissions SET status = ?, feedback = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;

  db.run(sql, [status, cleanFeedback, id], function (err) {
    if (err) return res.status(500).json({ error: 'Database update error.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Submission not found.' });

    db.get(`SELECT * FROM submissions WHERE id = ?`, [id], (err, row) => {
      if (err) return res.status(500).json({ error: 'Error fetching updated record.' });
      res.json(row);
    });
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});