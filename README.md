# Intern Management System

A robust and premium Full-Stack Intern Management System designed for **DecodeLabs - Project 4**. This application enables administrators to register, view, update, and manage intern profiles and contact information through a clean, modern user interface powered by a Node.js/Express API.

---

## 🚀 Features

- **Dashboard Statistics**: Instant overview of the program's health with metrics for **Total Interns**, **Active Interns**, and **Pending Interns**.
- **Comprehensive CRUD Operations**:
  - **Create**: Register new interns with detailed information (Name, Email, Contact, Role, Skills, Start Date, and Status).
  - **Read**: View list of all registered interns with real-time fuzzy search by name, role, or skills.
  - **Update (Full)**: Edit an intern's full profile details (PUT request).
  - **Update (Partial)**: Fast contact number updating (PATCH request).
  - **Delete**: Safely remove intern records from the database.
- **Data Persistence**: Uses a secure local JSON-based data vault (`backend/data/interns.json`).
- **Input Validation**: Robust validation rules on both frontend and backend to guarantee clean data input, check unique emails, validate phone formats, and prevent malformed requests.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Semantic layout.
- **Vanilla CSS**: Premium modern stylesheet with responsive design, glassmorphic inputs, and subtle micro-animations.
- **Vanilla JavaScript**: Lightweight Single-Page App (SPA) logic using modern Async/Await API integration and clean event-driven state updates.

### Backend
- **Node.js**: Server runtime.
- **Express.js**: REST API routing and middleware management.
- **Morgan**: HTTP request logging.
- **Cors**: Cross-Origin Resource Sharing middleware.
- **File System (fs)**: Lightweight data storage database in JSON format.

---

## 📂 Project Structure

```text
├── backend/
│   ├── data/
│   │   └── interns.json       # JSON file database storage
│   ├── node_modules/          # Backend dependencies
│   ├── package.json           # Backend NPM package definitions
│   └── server.js              # Core REST API express server
├── frontend/
│   ├── index.html             # Client SPA interface
│   ├── style.css              # Custom styling sheet
│   └── app.js                 # Frontend application script
├── package.json               # Main orchestration script & project config
└── README.md                  # System documentation (This file)
```

---

## 🚦 Getting Started

### 📋 Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v16.0.0 or higher is recommended).

### 🔧 Installation & Setup

1. **Install Dependencies**
   Run the installation command in the project root directory:
   ```bash
   npm run install-all
   ```
   *Alternatively, you can navigate to the `backend/` folder and run `npm install`.*

2. **Start the Application**
   Run the start command from the project root:
   ```bash
   npm start
   ```
   *The Express backend server will spin up and automatically serve the frontend files.*

3. **Access the Dashboard**
   Open your browser and navigate to:
   [http://localhost:5000](http://localhost:5000)

---

## 🔌 API Endpoints

All routes are prefixed with `/api/interns`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/interns` | Retrieves all registered interns |
| **POST** | `/api/interns` | Registers a new intern (validation checks apply) |
| **PUT** | `/api/interns/:id` | Performs a full profile update for a specific intern |
| **PATCH** | `/api/interns/:id` | Performs a partial update (contact details only) |
| **DELETE** | `/api/interns/:id` | Deletes an intern profile from the registry |
