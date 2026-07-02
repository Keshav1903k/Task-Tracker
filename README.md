# VeloTask — Premium MERN Stack Task Tracker

VeloTask is a responsive, feature-rich Task Tracker web application built using the MERN Stack (MongoDB, Express, React, Node.js). 

It features a custom glassmorphism theme, real-time client-side sorting and filter capabilities, interactive checklist subtasks, automated state updates, custom toast notifications, and a resilient fallback database mechanism.

---

## 🚀 Key Features

*   **REST CRUD APIs**: Fully functional Express backend endpoints handling tasks creation, updating, retrieval, and deletion.
*   **Database Resilience**: Automatic detection of MongoDB connectivity. If MongoDB is unavailable, the application transparently falls back to a filesystem-based JSON database service (`backend/data/tasks_fallback.json`) and labels the UI as running in "Demo Mode".
*   **Interactive Checklist Subtasks**: Tasks can have multiple child checklist items. Completing checklist items dynamically recalculates progress percentages. Checking all subtasks automatically shifts the task status to "Completed".
*   **Real-time Filters, Search & Sorting**: Instant keypress searching, filtering by workspace categories (Work, Personal, Ideas, Shopping, Urgent), tabs filtering by status (Pending, In Progress, Completed), and sorting by due date, priority weight, or date created.
*   **Aesthetics**: Glassmorphic layout using vanilla CSS. Custom typography with Outfit & Plus Jakarta Sans. Pulsing status indicators, due date warnings (marking red for overdue and orange for near-due), and animated in-app toasts.
*   **Multi-viewport Responsive Design**: Adapts for mobile drawers, tablet grids, and desktop panels.

---

## 📂 Project Structure

```
Task Tracker/
├── backend/
│   ├── config/
│   │   └── db.js            # MongoDB Mongoose connection handler
│   ├── controllers/
│   │   └── taskController.js# Express controllers with validation & fallback checks
│   ├── models/
│   │   └── Task.js          # Mongoose Task Schema (with subtask arrays & virtual progress)
│   ├── routes/
│   │   └── taskRoutes.js    # REST API router endpoints
│   ├── services/
│   │   └── localDbService.js# Local JSON-file filesystem database service
│   ├── .env.example         # Template for environment configurations
│   ├── server.js            # Express server entry point
│   └── package.json         # Backend dependencies list
├── frontend/
│   ├── src/
│   │   ├── components/      # UI: Sidebar, TaskCard, TaskModal, DashboardStats, Toast
│   │   ├── context/         # React Context for API requests, theme toggle, and toasts
│   │   ├── App.jsx          # React page layout and query logic
│   │   ├── index.css        # Vanilla CSS tokens, glassmorphism templates, animations
│   │   └── main.jsx         # React mounting entry point
│   ├── index.html           # HTML template with Google Fonts
│   └── package.json         # Frontend dependencies list
├── package.json             # Root workspace scripts (using concurrently)
└── README.md                # General documentation
```

---

## 🛠️ Local Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (version 18+ recommended) installed.

### Step 1: Install Dependencies
Open your terminal in the root workspace directory and run:
```bash
npm run install-all
```
This runs installations in the root folder, the `/backend` folder, and the `/frontend` folder.

### Step 2: Start Development Servers
Run the dev servers concurrently with:
```bash
npm run dev
```
*   **Frontend**: http://localhost:5173/
*   **Backend REST API**: http://localhost:5000/api/tasks

By default, the application runs in **Demo Mode (JSON Fallback)** if no environment file is supplied, making it instantly reviewable without database setup.

### Step 3: Configure Live MongoDB Atlas
To connect to a production MongoDB database:
1. Copy `backend/.env.example` to `backend/.env`.
2. Add your MongoDB Connection String to `MONGODB_URI`:
    ```env
    PORT=5000
    MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/tasktracker?retryWrites=true&w=majority
    ```
3. Save the file. The Express server will restart automatically, and the UI status pill will transition to "MongoDB Connected".
