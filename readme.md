# Client Deliverable Review Tracker

A full-stack web application developed for **LaunchEd Global** to manage project submissions and reviews between developers and reviewers.

Developers can submit project details along with their GitHub repository URLs. Reviewers can review submissions, approve projects, or request changes with feedback.

## Features

### Developer
- Submit project title.
- Provide GitHub repository URL.
- Add a short project summary.
- View submission status.
- View reviewer feedback.

### Reviewer
- View all project submissions.
- Review project details.
- Approve submissions.
- Request changes with mandatory feedback.
- Track submission statuses and feedback.

### Backend & Database
- RESTful APIs using Express.js.
- Server-side input validation.
- SQLite database for persistent storage.
- Automatic database table initialization.
- Demo data insertion when the database is empty.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | SQLite3 |
| API | REST API |

## Project Structure

```text
deliverpro/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── database.js
├── server.js
├── package.json
├── package-lock.json
├── tracker.db
├── README.md
└── TEST_LOG.md
```

## Prerequisites

- Node.js
- npm (Node Package Manager)

## Installation and Setup

**1. Clone the repository or download the project ZIP.**

```bash
git clone https://github.com/meghaagarwalfzd-hash/deliverable-review-tracker.git
```

Alternatively, extract the downloaded ZIP file.

**2. Navigate to the project directory.**

```bash
cd cd deliverable-review-tracker
```

**3. Install dependencies.**

```bash
npm install
```

**4. Start the application.**

```bash
npm start
```

**5. Open the application in your browser.**

```text
http://localhost:3000
```

The application initializes the SQLite database and creates the required submissions table automatically.

## REST API Endpoints

The application provides three REST API endpoints.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/submissions` | Create a new submission |
| GET | `/api/submissions` | Retrieve all submissions |
| PATCH | `/api/submissions/:id/review` | Update submission review |

### 1. Create Submission

**POST** `/api/submissions`

Example request body:

```json
{
  "title": "Login Page Revamp",
  "repo_url": "https://github.com/user/login-page",
  "summary": "Redesigned the login page with responsive styling."
}
```

New submissions are assigned the `Pending` status.

### 2. Get All Submissions

**GET** `/api/submissions`

Returns all submissions with project details, status, feedback, and timestamps.

### 3. Review Submission

**PATCH** `/api/submissions/:id/review`

Example request for approval:

```json
{
  "status": "Approved",
  "feedback": ""
}
```

Example request for changes:

```json
{
  "status": "Changes Requested",
  "feedback": "Please improve the responsive layout."
}
```

Feedback is mandatory when requesting changes.

## Input Validation

The application performs server-side validation:

- Project title must contain at least 3 characters and cannot exceed 120 characters.
- GitHub repository URL must follow the accepted URL format.
- Project summary must contain at least 10 characters and cannot exceed 500 characters.
- Review status must be either Approved or Changes Requested.
- Feedback must contain at least 5 characters when requesting changes.

Invalid requests return appropriate error responses.

## Database

The application uses SQLite with a single table named `submissions`.

The table stores:

- `id` – Unique submission ID.
- `title` – Project title.
- `repo_url` – GitHub repository URL.
- `summary` – Project description.
- `status` – Current review status.
- `feedback` – Reviewer comments.
- `created_at` – Submission creation timestamp.
- `updated_at` – Last review update timestamp.

Submission data persists across server restarts.

## Testing

The application was tested for:

- Invalid GitHub URL rejection.
- Mandatory reviewer feedback.
- Successful submission approval.
- Data persistence after server restart.

Refer to **TEST_LOG.md** for detailed test scenarios and results.

## Future Enhancements

- Separate authentication for developers and reviewers.
- Search and filter submissions by status.
- Email notifications for review updates.
- Blockchain-based verification of approved submissions.

---

**Developed using HTML, CSS, JavaScript, Node.js, Express.js, and SQLite.**
