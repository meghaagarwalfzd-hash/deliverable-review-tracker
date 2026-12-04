const API = '/api/submissions';

const submissionForm = document.getElementById('submissionForm');
const formMessage = document.getElementById('formMessage');
const reviewList = document.getElementById('reviewList');
const submissionList = document.getElementById('submissionList');

const statTotal = document.getElementById('statTotal');
const statPending = document.getElementById('statPending');
const statApproved = document.getElementById('statApproved');
const statChanges = document.getElementById('statChanges');

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function badgeClass(status) {
  if (status === 'Changes Requested') return 'changes-requested';
  return status;
}

// ---------- CREATE ----------
submissionForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = '';
  formMessage.className = 'message';

  const payload = {
    title: document.getElementById('title').value.trim(),
    repo_url: document.getElementById('repo_url').value.trim(),
    summary: document.getElementById('summary').value.trim()
  };

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
      formMessage.textContent = (data.errors || [data.error || 'Submission failed.']).join(' ');
      formMessage.classList.add('error');
      return;
    }

    formMessage.textContent = `✅ "${data.title}" submitted as Pending.`;
    formMessage.classList.add('success');
    submissionForm.reset();
    loadSubmissions(); // Refresh list instantly
  } catch (err) {
    formMessage.textContent = 'Network error. Please try again.';
    formMessage.classList.add('error');
  }
});

// ---------- LIST ----------
async function loadSubmissions() {
  try {
    const res = await fetch(API);
    const rows = await res.json();

    // Update stats
    if (statTotal) statTotal.textContent = rows.length;
    if (statPending) statPending.textContent = rows.filter(r => r.status === 'Pending').length;
    if (statApproved) statApproved.textContent = rows.filter(r => r.status === 'Approved').length;
    if (statChanges) statChanges.textContent = rows.filter(r => r.status === 'Changes Requested').length;

    renderReviewQueue(rows);
    renderSubmissionList(rows);
  } catch (err) {
    reviewList.innerHTML = `<p class="empty">Failed to load submissions. Check backend.</p>`;
    submissionList.innerHTML = `<p class="empty">Failed to load submissions. Check backend.</p>`;
  }
}

// ---------- REVIEWER QUEUE ----------
function renderReviewQueue(rows) {
  const pending = rows.filter((r) => r.status === 'Pending');
  if (pending.length === 0) {
    reviewList.innerHTML = `<p class="empty">🎉 No pending submissions to review.</p>`;
    return;
  }

  reviewList.innerHTML = pending.map((r) => `
    <div class="card" data-id="${r.id}">
      <h3>${escapeHtml(r.title)}</h3>
      <a href="${escapeHtml(r.repo_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.repo_url)}</a>
      <p class="summary">${escapeHtml(r.summary)}</p>
      <span class="badge Pending">Pending</span>
      <div class="review-actions">
        <textarea class="feedback-input" rows="2" placeholder="Feedback (required for changes)"></textarea>
        <button class="btn approve" data-action="approve">✅ Approve</button>
        <button class="btn changes" data-action="changes">🔁 Request Changes</button>
      </div>
      <div class="message" data-msg></div>
    </div>
  `).join('');

  reviewList.querySelectorAll('.card').forEach((card) => {
    const id = card.dataset.id;
    const feedbackInput = card.querySelector('.feedback-input');
    const msgEl = card.querySelector('[data-msg]');

    card.querySelector('[data-action="approve"]').addEventListener('click', () => {
      submitReview(id, 'Approved', feedbackInput.value, msgEl, feedbackInput);
    });
    card.querySelector('[data-action="changes"]').addEventListener('click', () => {
      submitReview(id, 'Changes Requested', feedbackInput.value, msgEl, feedbackInput);
    });
  });
}

async function submitReview(id, status, feedback, msgEl, feedbackInput) {
  msgEl.textContent = '';
  msgEl.className = 'message';

  if (status === 'Changes Requested' && feedback.trim().length < 5) {
    msgEl.textContent = 'Feedback is required (min 5 characters) to request changes.';
    msgEl.classList.add('error');
    return;
  }

  try {
    const res = await fetch(`${API}/${id}/review`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, feedback: feedback.trim() })
    });
    const data = await res.json();

    if (!res.ok) {
      msgEl.textContent = (data.errors || [data.error || 'Review failed.']).join(' ');
      msgEl.classList.add('error');
      return;
    }

    loadSubmissions(); // Refresh instantly
  } catch (err) {
    msgEl.textContent = 'Network error. Please try again.';
    msgEl.classList.add('error');
  }
}

// ---------- ALL SUBMISSIONS LIST ----------
function renderSubmissionList(rows) {
  if (rows.length === 0) {
    submissionList.innerHTML = `<p class="empty">No submissions yet.</p>`;
    return;
  }

  submissionList.innerHTML = rows.map((r) => `
    <div class="card">
      <h3>${escapeHtml(r.title)}</h3>
      <a href="${escapeHtml(r.repo_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.repo_url)}</a>
      <p class="summary">${escapeHtml(r.summary)}</p>
      <span class="badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span>
      ${r.feedback ? `<div class="feedback">💬 ${escapeHtml(r.feedback)}</div>` : ''}
      <div class="meta">Updated: ${new Date(r.updated_at).toLocaleString()}</div>
    </div>
  `).join('');
}

// ---------- INIT ----------
// This runs the moment script loads
loadSubmissions();